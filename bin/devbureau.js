#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { createHash } = require("crypto");

const PACKAGE = path.resolve(__dirname, "..");
const KIT = path.join(PACKAGE, "kit");
const EXTRAS = path.join(PACKAGE, "extras");
const VERSION = require("../package.json").version;
const MANIFEST = ".devbureau/manifest.json";
const START = "<!-- devbureau:start -->";
const END = "<!-- devbureau:end -->";
const CODEX_LIMIT = 32 * 1024; // Codex cuts project instructions here by default.

const isPortuguese = (Intl.DateTimeFormat().resolvedOptions().locale || "").toLowerCase().startsWith("pt");
const say = (pt, en) => console.log(isPortuguese ? pt : en);

// ── files ────────────────────────────────────────────────────────────────────
const posix = (p) => p.split(path.sep).join("/");
const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);

function write(file, content) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
}

function listFiles(dir) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        if (entry.name === "__pycache__") return [];
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? listFiles(full).map((f) => `${entry.name}/${f}`) : [entry.name];
    });
}

const sha = (data) => createHash("sha256").update(data).digest("hex");
// Git may rewrite line endings on checkout, which is not a customization.
const hash = (data) => sha(data.includes(0) ? data : Buffer.from(data.toString("utf8").replace(/\r\n/g, "\n")));
const hashOf = (file) => (fs.existsSync(file) && fs.statSync(file).isFile() ? hash(fs.readFileSync(file)) : null);

function removeEmptyFolders(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }))
        if (entry.isDirectory()) removeEmptyFolders(path.join(dir, entry.name));
    if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
}

/** Compiled leftovers that Python rebuilds by itself. */
function removePythonCache(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const full = path.join(dir, entry.name);
        if (entry.name === "__pycache__") fs.rmSync(full, { recursive: true, force: true });
        else removePythonCache(full);
    }
}

function parseJson(file) {
    const text = read(file);
    if (text === null) return {};
    try {
        return JSON.parse(text.replace(/^\uFEFF/, ""));
    } catch {
        return null;
    }
}

// ── what the kit owns in a project ───────────────────────────────────────────
function availableExtras() {
    const found = new Map();
    for (const file of listFiles(EXTRAS).filter((f) => /^[^/]+\/[^/]+\/SKILL\.md$/.test(f))) {
        const [pack, skill] = file.split("/");
        const [, description = ""] = read(path.join(EXTRAS, file)).match(/^description:\s*(.+)$/m) || [];
        found.set(skill, { pack, description: description.replace(/^["']|["']$/g, "") });
    }
    return found;
}

function codexAgent(markdown) {
    const [, head, body] = markdown.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const field = (name) => JSON.stringify(head.match(new RegExp(`^${name}:\\s*(.+)$`, "m"))[1]);
    return `name = ${field("name")}\ndescription = ${field("description")}\ndeveloper_instructions = '''\n${body.trim()}\n'''\n`;
}

/** Every file the kit writes whole: path in the project -> content. */
function ownedFiles(extras) {
    const files = new Map([[".devbureau/hook.js", fs.readFileSync(path.join(KIT, "hook.js"))]]);
    const addSkill = (dir, name) => {
        for (const file of listFiles(dir)) {
            const content = fs.readFileSync(path.join(dir, file));
            files.set(`.agents/skills/${name}/${file}`, content);
            files.set(`.claude/skills/${name}/${file}`, content);
        }
    };
    for (const name of fs.readdirSync(path.join(KIT, "skills"))) addSkill(path.join(KIT, "skills", name), name);
    const available = availableExtras();
    for (const name of extras) addSkill(path.join(EXTRAS, available.get(name).pack, name), name);
    for (const name of fs.readdirSync(path.join(KIT, "agents"))) {
        const content = fs.readFileSync(path.join(KIT, "agents", name));
        files.set(`.agents/agents/${name}`, content);
        files.set(`.claude/agents/${name}`, content);
        files.set(`.codex/agents/${name.replace(/\.md$/, ".toml")}`, Buffer.from(codexAgent(content.toString("utf8"))));
    }
    return files;
}

// ── files shared with the person: only our block or our entries change ───────
const POINTER =
    "Project instructions are in `AGENTS.md`, at the root of this repository. If they are not already in your context, read that file before doing anything else.";

const isOldGenerated = (text) => /auto-generated/i.test(text.slice(0, 600)) && /devbureau|sync_ide/i.test(text.slice(0, 900));

function withBlock(current, content) {
    const block = `${START}\n${content.trim()}\n${END}`;
    if (!current || !current.trim() || isOldGenerated(current)) return `${block}\n`;
    const from = current.indexOf(START);
    const to = current.indexOf(END);
    if (from >= 0 && to > from) return current.slice(0, from) + block + current.slice(to + END.length);
    return `${current.trimEnd()}\n\n${block}\n`;
}

function withoutBlock(current) {
    const from = current.indexOf(START);
    const to = current.indexOf(END);
    if (from < 0 || to < from) return current;
    const rest = `${current.slice(0, from).trimEnd()}\n${current.slice(to + END.length)}`.trim();
    return rest ? `${rest}\n` : "";
}

const CURSOR_HEAD = "---\ndescription: Project instructions\nalwaysApply: true\n---\n";

/** Older tools, or ones that give their own file priority, get a pointer. */
const TOOLS = {
    cursor: { file: ".cursor/rules/00-core.mdc", signs: [".cursor", ".cursorrules"], head: CURSOR_HEAD },
    copilot: { file: ".github/copilot-instructions.md", signs: [".github/copilot-instructions.md"] },
    windsurf: { file: ".windsurfrules", signs: [".windsurf", ".windsurfrules"] },
    cline: { file: ".clinerules", signs: [".cline", ".clinerules"] },
    roocode: { file: ".roorules", signs: [".roo", ".roorules"] },
    zed: { file: ".rules", signs: [".rules"] }, // Zed reads only the first file it finds.
};
// These read AGENTS.md (or files every install writes) and need nothing else.
const NATIVE = ["claude", "codex", "antigravity", "opencode", "gemini", "all"];

function sharedFiles(root, requested) {
    const texts = new Map([
        ["AGENTS.md", read(path.join(KIT, "AGENTS.md"))],
        ["GEMINI.md", "@AGENTS.md"],
    ]);
    const claude = read(path.join(root, "CLAUDE.md"));
    const importsIt = claude && !claude.includes(START) && /^@(?:\.\/)?AGENTS\.md\s*$/m.test(claude);
    if (!importsIt) texts.set("CLAUDE.md", "@AGENTS.md");
    for (const [tool, { file, signs }] of Object.entries(TOOLS)) {
        const inUse = signs.some((sign) => fs.existsSync(path.join(root, sign)));
        const target = path.join(root, file);
        const isFolder = fs.existsSync(target) && fs.statSync(target).isDirectory();
        const wanted = inUse || requested.includes(tool) || requested.includes("all");
        if (wanted) texts.set(isFolder ? `${file}/devbureau.md` : file, POINTER);
    }
    return texts;
}

const HOOK_MARK = /\.devbureau[/\\]hook\.js|\.agent[/\\]scripts[/\\]/;
const isOurs = (entry) => HOOK_MARK.test(JSON.stringify(entry));

// Tools start hooks from different folders (Antigravity: .agents/, Codex: wherever
// the session is), so this walks up to the guard. No $, % or backtick: the same
// text must survive cmd.exe, PowerShell and sh.
const findAndRun = (tool) =>
    `node -e "const p=require('path');let d=process.cwd(),h;for(;;){try{h=require(p.join(d,'.devbureau/hook.js'));break}catch{}if(d===(d=p.dirname(d)))break}h&&h.main('${tool}')"`;

function hookSettings() {
    const shell = "Bash|PowerShell";
    const edit = "Edit|Write|MultiEdit|NotebookEdit";
    const browser = "mcp__.*(browser|playwright|chrome|preview).*";
    const run = { type: "command", command: "node", args: ["${CLAUDE_PROJECT_DIR}/.devbureau/hook.js", "claude"], timeout: 15 };
    const claude = {
        SessionStart: [{ matcher: "startup", hooks: [run] }],
        PreToolUse: [{ matcher: `${shell}|${edit}`, hooks: [run] }],
        PostToolUse: [{ matcher: `${shell}|${edit}|${browser}`, hooks: [run] }],
        PostToolUseFailure: [{ matcher: shell, hooks: [run] }],
        Stop: [{ hooks: [run] }],
    };
    const codexRun = {
        type: "command",
        command: findAndRun("codex"),
        timeout: 15,
    };
    const codex = {
        PreToolUse: [{ matcher: "Bash|apply_patch", hooks: [codexRun] }],
        PostToolUse: [{ matcher: `Bash|apply_patch|${browser}`, hooks: [codexRun] }],
        Stop: [{ hooks: [codexRun] }],
    };
    const agyRun = { type: "command", command: findAndRun("antigravity"), timeout: 15 };
    const agyTools = "run_command|write_file|edit_file|write_to_file|replace_file_content|multi_replace_file_content";
    const antigravity = {
        PreToolUse: [{ matcher: agyTools, hooks: [agyRun] }],
        PostToolUse: [{ matcher: `${agyTools}|browser_.*`, hooks: [agyRun] }],
        Stop: [agyRun],
    };
    return { claude, codex, antigravity };
}

/** Replaces our entries in an event map and keeps everyone else's. */
function mergeHooks(existing, ours) {
    const merged = {};
    for (const event of new Set([...Object.keys(existing || {}), ...Object.keys(ours)])) {
        const others = ((existing || {})[event] || [])
            .map((group) => (group.hooks ? { ...group, hooks: group.hooks.filter((h) => !isOurs(h)) } : group))
            .filter((group) => (group.hooks ? group.hooks.length : !isOurs(group)));
        const all = [...others, ...(ours[event] || [])];
        if (all.length) merged[event] = all;
    }
    return merged;
}

/** Path -> JSON, or null when the file cannot be read and must be left alone. */
function hookFiles(root, withOurs = true) {
    const ours = withOurs ? hookSettings() : { claude: {}, codex: {}, antigravity: {} };
    const result = new Map();
    const settings = parseJson(path.join(root, ".claude/settings.json"));
    if (settings) {
        const { permissions } = settings;
        const next = { ...settings, hooks: mergeHooks(settings.hooks, ours.claude) };
        if (permissions) {
            next.permissions = { ...permissions };
            for (const list of ["allow", "ask", "deny"])
                if (Array.isArray(permissions[list]))
                    next.permissions[list] = permissions[list].filter((rule) => !rule.includes(".agent/"));
        }
        if (!Object.keys(next.hooks).length) delete next.hooks;
        result.set(".claude/settings.json", next);
    } else result.set(".claude/settings.json", null);

    const codex = parseJson(path.join(root, ".codex/hooks.json"));
    result.set(".codex/hooks.json", codex && { ...codex, hooks: mergeHooks(codex.hooks, ours.codex) });

    const agy = parseJson(path.join(root, ".agents/hooks.json"));
    if (agy) {
        const { devbureau, ...others } = agy;
        result.set(".agents/hooks.json", withOurs ? { ...others, devbureau: ours.antigravity } : others);
    } else result.set(".agents/hooks.json", null);
    return result;
}

const isEmptyConfig = (json) =>
    Object.values(json).every((value) => value && typeof value === "object" && !Object.keys(value).length);

// ── Git ──────────────────────────────────────────────────────────────────────
const PRE_COMMIT = `#!/bin/sh
# DevBureau: keeps secrets out of Git. Remove this file to turn it off.
command -v node >/dev/null 2>&1 || exit 0
[ -f .devbureau/hook.js ] || exit 0
exec node .devbureau/hook.js pre-commit
`;

function preCommitPath(root) {
    const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8" });
    const top = git("rev-parse", "--show-toplevel");
    if (top.error || top.status !== 0 || path.resolve(top.stdout.trim()) !== path.resolve(fs.realpathSync.native(root))) return null;
    if ((git("config", "core.hooksPath").stdout || "").trim()) return null;
    return path.resolve(root, git("rev-parse", "--git-path", "hooks/pre-commit").stdout.trim());
}

function installPreCommit(root) {
    const file = preCommitPath(root);
    if (!file) return "none";
    const current = read(file);
    if (current !== null && !/DevBureau/i.test(current)) return "foreign";
    write(file, PRE_COMMIT);
    fs.chmodSync(file, 0o755);
    const old = `${file}.py`;
    if (/DevBureau/i.test(read(old) || "")) fs.rmSync(old);
    return "ok";
}

function ignoreLocalFiles(root) {
    const file = path.join(root, ".gitignore");
    const current = read(file) || "";
    const missing = [".env", ".devbureau/state/"].filter(
        (line) => !current.split(/\r?\n/).some((l) => l.trim().replace(/^\//, "") === line),
    );
    if (missing.length) write(file, `${current && !current.endsWith("\n") ? `${current}\n` : current}${missing.join("\n")}\n`);
}

// ── installations made before 4.0 ────────────────────────────────────────────
const OLD_MANIFEST = ".devbureau-manifest.json";
const OLD_VERSION = ".devbureau-version";
const OLD_GENERATED_DIRS = [".cursor/rules", ".github/instructions"];
const OLD_RULE_NAMES = /\/(00-core|backend|code-quality|frontend|karpathy-guidelines|security)\.(mdc|instructions\.md)$/;

function sameAsShipped(file, oldHash) {
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
    const data = fs.readFileSync(file);
    const lf = data.toString("utf8").replace(/\r\n/g, "\n");
    return [data, lf, lf.replace(/\n/g, "\r\n")].some((version) => sha(version) === oldHash);
}

/** Files of the old kit that nobody changed, plus the rules it generated. */
function oldKitFiles(root) {
    const manifest = parseJson(path.join(root, OLD_MANIFEST)) || {};
    const shipped = Object.entries(manifest).filter(([file, oldHash]) => sameAsShipped(path.join(root, file), oldHash));
    const generated = [
        ".claude/CLAUDE.md",
        ...OLD_GENERATED_DIRS.flatMap((dir) => listFiles(path.join(root, dir)).map((file) => `${dir}/${file}`)),
    ].filter((file) => {
        const text = read(path.join(root, file)) || "";
        return isOldGenerated(text) || (OLD_RULE_NAMES.test(file) && /^# .*DevBureau/m.test(text) && !text.includes(START));
    });
    const leftovers = [OLD_MANIFEST, OLD_VERSION].filter((file) => fs.existsSync(path.join(root, file)));
    return [...shipped.map(([file]) => file), ...generated, ...leftovers];
}

// ── commands ─────────────────────────────────────────────────────────────────
function loadManifest(root) {
    const manifest = parseJson(path.join(root, MANIFEST));
    return manifest && manifest.files ? manifest : { version: null, files: {}, extras: [], tools: [] };
}

function install(root, { force = false, dryRun = false, tools = [], addExtras = [], dropExtras = [] } = {}) {
    const previous = loadManifest(root);
    const oldVersion = previous.version || (read(path.join(root, OLD_VERSION)) || "").trim() || null;
    const available = availableExtras();
    const extras = [...new Set([...previous.extras, ...addExtras])].filter((name) => available.has(name) && !dropExtras.includes(name));
    const requested = [...new Set([...(previous.tools || []), ...tools])];
    const report = { added: 0, updated: 0, removed: 0, kept: [], skipped: [], oldVersion };
    const put = (file, content) => dryRun || write(path.join(root, file), content);

    const shared = sharedFiles(root, requested); // looks at the folder before anything changes
    const old = oldKitFiles(root);
    for (const file of old) if (!dryRun) fs.rmSync(path.join(root, file), { force: true });
    report.removed += old.length;
    if (!dryRun) {
        removePythonCache(path.join(root, ".agent"));
        removeEmptyFolders(path.join(root, ".agent"));
    }

    const owned = ownedFiles(extras);
    const files = {};
    for (const [file, content] of owned) {
        const current = hashOf(path.join(root, file));
        const wanted = hash(content);
        const isChangedByUser = current !== null && current !== wanted && current !== previous.files[file];
        files[file] = wanted;
        if (current === wanted) continue;
        if (isChangedByUser && !force) {
            report.kept.push(file);
            if (previous.files[file]) files[file] = previous.files[file];
            else delete files[file];
            continue;
        }
        put(file, content);
        report[current === null ? "added" : "updated"]++;
    }
    for (const [file, knownHash] of Object.entries(previous.files)) {
        const current = hashOf(path.join(root, file));
        if (owned.has(file) || current === null) continue;
        if (current !== knownHash) report.kept.push(file);
        else {
            if (!dryRun) fs.rmSync(path.join(root, file));
            report.removed++;
        }
    }

    for (const [file, content] of shared) {
        const current = read(path.join(root, file));
        const head = !current && file.endsWith(".mdc") ? CURSOR_HEAD : "";
        const next = head + withBlock(current, content);
        if (next === current) continue;
        put(file, next);
        report[current === null ? "added" : "updated"]++;
    }
    for (const [file, json] of hookFiles(root)) {
        if (json === null) report.skipped.push(file);
        else {
            const next = `${JSON.stringify(json, null, 2)}\n`;
            if (next !== read(path.join(root, file))) put(file, next);
        }
    }
    if (dryRun) return report;
    ignoreLocalFiles(root);
    report.git = installPreCommit(root);
    for (const dir of [".agents/skills", ".claude/skills", ".cursor", ".github"]) removeEmptyFolders(path.join(root, dir));
    write(path.join(root, MANIFEST), `${JSON.stringify({ version: VERSION, extras, tools: requested, files }, null, 2)}\n`);
    return report;
}

function printReport(report, dryRun) {
    const tense = dryRun ? (isPortuguese ? " (simulação, nada foi alterado)" : " (simulation, nothing was changed)") : "";
    say(
        `✔ Arquivos: ${report.added} novos, ${report.updated} atualizados, ${report.removed} antigos removidos${tense}`,
        `✔ Files: ${report.added} new, ${report.updated} updated, ${report.removed} old ones removed${tense}`,
    );
    if (report.kept.length) {
        say(
            `⚠ Você alterou estes arquivos, então ficaram como estão (use --force para substituir):`,
            `⚠ You changed these files, so they were left alone (use --force to replace them):`,
        );
        report.kept.slice(0, 15).forEach((file) => console.log(`    ${file}`));
        if (report.kept.length > 15) console.log(`    … +${report.kept.length - 15}`);
    }
    for (const file of report.skipped)
        say(`⚠ ${file} não é um JSON válido e não foi tocado: as travas dessa ferramenta ficaram desligadas.`, `⚠ ${file} is not valid JSON and was left alone: the guards of that tool are off.`);
    if (report.git === "foreign")
        say("ℹ Já existe um pre-commit neste projeto; ele não foi alterado.", "ℹ This project already has a pre-commit hook; it was not changed.");
}

function printNews(from) {
    if (!from || from === VERSION) return;
    const notes = read(path.join(PACKAGE, isPortuguese ? "RELEASE_NOTES_pt-BR.md" : "RELEASE_NOTES.md")) || "";
    const entries = notes.split(/^(?=### \[)/m).slice(1);
    const known = entries.findIndex((entry) => entry.startsWith(`### [${from}]`));
    const news = entries.slice(0, known > 0 ? known : 1).slice(0, 3);
    if (news.length) console.log(`\n${news.join("").trim()}\n`);
}

function parseTools(args) {
    const names = args
        .filter((arg) => arg.startsWith("--target="))
        .flatMap((arg) => arg.slice(9).toLowerCase().split(/[,\s]+/))
        .filter(Boolean);
    const unknown = names.filter((name) => !TOOLS[name] && !NATIVE.includes(name));
    if (unknown.length) say(`⚠ Ferramenta desconhecida: ${unknown.join(", ")}`, `⚠ Unknown tool: ${unknown.join(", ")}`);
    return names.filter((name) => TOOLS[name] || name === "all");
}

function setUp(args) {
    const root = process.cwd();
    const dryRun = args.includes("--dry-run");
    console.log(`\nDevBureau ${VERSION}\n`);
    const report = install(root, { force: args.includes("--force"), dryRun, tools: parseTools(args) });
    printReport(report, dryRun);
    if (dryRun) return;
    printNews(report.oldVersion);
    if (listFiles(path.join(root, ".agent")).length)
        say(
            "ℹ A pasta .agent/ guarda arquivos que você criou ou alterou na versão antiga. Nada seu foi apagado; peça à IA para levar as anotações úteis para o PROJECT.md.",
            "ℹ The .agent/ folder holds files you created or changed in the old version. Nothing of yours was deleted; ask the AI to bring the useful notes into PROJECT.md.",
        );
    say(
        "\nPronto. Abra esta pasta na sua ferramenta de IA e conte o que você quer, com as suas palavras.\nNo Codex, confirme as travas do projeto com /hooks na primeira vez.\n",
        "\nReady. Open this folder in your AI tool and say what you want, in your own words.\nIn Codex, approve the project's guards with /hooks the first time.\n",
    );
}

function changeExtras(args, isAdding) {
    const available = availableExtras();
    const names = args.filter((arg) => !arg.startsWith("--"));
    const chosen = [...available].filter(([skill, { pack }]) => names.includes(skill) || names.includes(pack)).map(([skill]) => skill);
    const unknown = names.filter((name) => !available.has(name) && ![...available.values()].some(({ pack }) => pack === name));
    if (!chosen.length || unknown.length) {
        say(`Não encontrei: ${unknown.join(", ") || "(nenhum nome)"}. Veja as opções com: npx devbureau list`, `Not found: ${unknown.join(", ") || "(no name)"}. See the options with: npx devbureau list`);
        process.exitCode = 1;
        return;
    }
    const report = install(process.cwd(), isAdding ? { addExtras: chosen } : { dropExtras: chosen });
    printReport(report, false);
    console.log(`${isAdding ? "+" : "-"} ${chosen.join(", ")}`);
}

function list() {
    const installed = loadManifest(process.cwd()).extras;
    say(
        "Guias opcionais. O kit funciona sem eles. Instale um grupo ou um guia: npx devbureau add <nome>\n",
        "Optional guides. The kit works without them. Install a group or a guide: npx devbureau add <name>\n",
    );
    let current = "";
    for (const [skill, { pack, description }] of [...availableExtras()].sort((a, b) => `${a[1].pack}${a[0]}`.localeCompare(`${b[1].pack}${b[0]}`))) {
        if (pack !== current) console.log(`\n${(current = pack)}`);
        console.log(`  ${installed.includes(skill) ? "●" : "○"} ${skill.padEnd(30)} ${description.slice(0, 90)}`);
    }
}

function doctor() {
    const root = process.cwd();
    const manifest = loadManifest(root);
    const problems = [];
    const check = (ok, pt, en) => ok || problems.push(isPortuguese ? pt : en);
    check(manifest.version, "O DevBureau não está instalado nesta pasta. Rode: npx devbureau init", "DevBureau is not installed in this folder. Run: npx devbureau init");
    if (manifest.version) {
        const lost = Object.keys(manifest.files).filter((file) => !fs.existsSync(path.join(root, file)));
        check(!lost.length, `Faltam ${lost.length} arquivos (ex.: ${lost[0]}). Rode: npx devbureau update`, `${lost.length} files are missing (e.g. ${lost[0]}). Run: npx devbureau update`);
        const rules = read(path.join(root, "AGENTS.md")) || "";
        check(rules.includes(START), "O AGENTS.md está sem as regras do kit. Rode: npx devbureau update", "AGENTS.md lost the kit's rules. Run: npx devbureau update");
        check(Buffer.byteLength(rules) < CODEX_LIMIT, "O AGENTS.md passou de 32 KB e o Codex vai cortar o final. Resuma o texto que você acrescentou.", "AGENTS.md is over 32 KB and Codex will cut its end. Shorten the text you added.");
        for (const [file, json] of hookFiles(root)) {
            const saved = read(path.join(root, file)) || "";
            check(json && HOOK_MARK.test(saved), `As travas não estão ligadas em ${file}. Rode: npx devbureau update`, `The guards are not on in ${file}. Run: npx devbureau update`);
        }
        const probe = spawnSync(process.execPath, [path.join(root, ".devbureau/hook.js"), "claude"], {
            input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git commit --no-verify" } }),
            encoding: "utf8",
        });
        check(/"deny"/.test(probe.stdout), "As travas não responderam ao teste. Rode: npx devbureau update --force", "The guards did not answer the test. Run: npx devbureau update --force");
        const newer = spawnSync("node", ["--version"], { encoding: "utf8" });
        check(!newer.error, "O comando node não foi encontrado, então as travas não funcionam.", "The node command was not found, so the guards cannot run.");
    }
    problems.forEach((problem) => console.log(`✘ ${problem}`));
    if (problems.length) process.exitCode = 1;
    else say(`✔ Tudo certo (versão ${manifest.version}).`, `✔ All good (version ${manifest.version}).`);
}

function uninstall(args) {
    const root = process.cwd();
    const dryRun = args.includes("--dry-run");
    const manifest = loadManifest(root);
    if (!manifest.version) return doctor();
    const kept = [];
    let removed = 0;
    for (const [file, knownHash] of Object.entries(manifest.files)) {
        const current = hashOf(path.join(root, file));
        if (current === null) continue;
        if (current !== knownHash) {
            kept.push(file);
            continue;
        }
        if (!dryRun) fs.rmSync(path.join(root, file));
        removed++;
    }
    if (!dryRun) {
        for (const file of ["CLAUDE.md", "AGENTS.md", "GEMINI.md", ...Object.values(TOOLS).map((tool) => tool.file), ".clinerules/devbureau.md"]) {
            const target = path.join(root, file);
            if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) continue;
            const current = read(target);
            if (!current.includes(START)) continue;
            const rest = withoutBlock(current);
            if (rest.trim() && rest.trim() !== CURSOR_HEAD.trim()) write(target, rest);
            else fs.rmSync(target);
        }
        for (const [file, json] of hookFiles(root, false)) {
            const target = path.join(root, file);
            if (!json || !fs.existsSync(target)) continue;
            if (isEmptyConfig(json)) fs.rmSync(target);
            else write(target, `${JSON.stringify(json, null, 2)}\n`);
        }
        const hook = preCommitPath(root);
        if (hook && read(hook) === PRE_COMMIT) fs.rmSync(hook);
        fs.rmSync(path.join(root, ".devbureau"), { recursive: true, force: true });
        for (const dir of [".agents", ".claude", ".codex", ".cursor"]) removeEmptyFolders(path.join(root, dir));
    }
    say(`✔ ${removed} arquivos do kit ${dryRun ? "seriam removidos" : "removidos"}. O PROJECT.md e o seu trabalho ficam.`, `✔ ${removed} kit files ${dryRun ? "would be removed" : "removed"}. PROJECT.md and your work stay.`);
    if (kept.length) say(`⚠ Mantidos porque você alterou: ${kept.join(", ")}`, `⚠ Kept because you changed them: ${kept.join(", ")}`);
}

function usage() {
    say(
        `Uso: npx devbureau <comando>

  init [--target=cursor,cline,…]   instala nesta pasta, para todas as ferramentas de IA
  update [--dry-run] [--force]     atualiza; o que você alterou é preservado
  list                             mostra os guias opcionais
  add <nome> / remove <nome>       instala ou tira guias opcionais
  doctor                           confere se está tudo funcionando
  uninstall [--dry-run]            remove o kit e deixa o seu trabalho`,
        `Usage: npx devbureau <command>

  init [--target=cursor,cline,…]   install in this folder, for every AI tool
  update [--dry-run] [--force]     update; whatever you changed is kept
  list                             show the optional guides
  add <name> / remove <name>       install or remove optional guides
  doctor                           check that everything works
  uninstall [--dry-run]            remove the kit and leave your work`,
    );
}

function main() {
    const [command = "init", ...args] = process.argv.slice(2);
    const commands = {
        init: () => setUp(args),
        update: () => setUp(args),
        list,
        add: () => changeExtras(args, true),
        remove: () => changeExtras(args, false),
        doctor,
        uninstall: () => uninstall(args),
    };
    // A command changes the folder, so anything it does not understand must stop it before it starts.
    const flags = { init: ["--dry-run", "--force"], update: ["--dry-run", "--force"], uninstall: ["--dry-run"], list: [], doctor: [], add: [], remove: [] };
    const isHelp = args.some((arg) => arg === "--help" || arg === "-h" || arg === "help");
    const unknown = args.filter((arg) =>
        ["add", "remove"].includes(command) ? arg.startsWith("-") : !flags[command]?.includes(arg) && !(["init", "update"].includes(command) && arg.startsWith("--target=")),
    );
    if (commands[command] && !isHelp && !unknown.length) commands[command]();
    else if (commands[command] && !isHelp) {
        say(`✘ Opção desconhecida: ${unknown.join(", ")}. Nada foi alterado.`, `✘ Unknown option: ${unknown.join(", ")}. Nothing was changed.`);
        usage();
        process.exitCode = 1;
    } else {
        usage();
        if (!isHelp && !["help", "--help", "-h"].includes(command)) process.exitCode = 1;
    }
}

if (require.main === module) main();
module.exports = { install, withBlock, withoutBlock, mergeHooks, availableExtras, ownedFiles };
