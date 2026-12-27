#!/usr/bin/env node
"use strict";
/*
 * DevBureau guard: one set of rules for every AI tool that supports hooks.
 *
 *   node .devbureau/hook.js claude|codex|antigravity   (event as JSON on stdin)
 *   node .devbureau/hook.js pre-commit                 (Git, covers every tool)
 *   node .devbureau/hook.js sync                       (copy skills to .claude/)
 *
 * It must never get in the way by its own fault: any internal error allows the
 * action. To turn one guard off for a command the person asked for, set
 * DEVBUREAU_OFF to its name (or "all"): tests, secrets, verify, danger, evidence.
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const STATE_DIR = path.join(__dirname, "state");
const isOff = (guard) =>
    (process.env.DEVBUREAU_OFF || "")
        .split(",")
        .some((name) => ["all", guard].includes(name.trim()));

// ── text that only mentions a command is not the command ─────────────────────
const stripHeredocs = (text) =>
    text
        .replace(/<<[-~]?\s*['"]?(\w+)['"]?[^\n]*\n[\s\S]*?\n[ \t]*\1\b/g, "")
        .replace(/@(['"])[ \t]*\r?\n[\s\S]*?\n\1@/g, "");
const stripQuoted = (text) =>
    stripHeredocs(text).replace(/'[^']*'/g, "''").replace(/"[^"]*"/g, '""');

// ── rules on shell commands ──────────────────────────────────────────────────
const TEST_PATH =
    /(^|[/\\])(tests?|__tests__|specs?)([/\\]|$)|(^|[/\\])test_[^/\\]+\.py$|_test\.\w+$|\.(test|spec)\.[cm]?[jt]sx?$/i;
const DELETE =
    /(?:^|[;&|\n(]\s*)(?:git\s+rm|remove-item|rm|ri|rd|rmdir|del|erase)\s+[^;&|\n]*/gi;
const GENERATED = /(^|[/\\])(node_modules|dist|build|target|coverage|\.next|tmp|temp)([/\\]|$)/i;

function deletedTest(command) {
    for (const fragment of stripHeredocs(command).match(DELETE) || []) {
        for (const token of fragment.replace(/["']/g, " ").split(/\s+/)) {
            if (token.startsWith("-") || GENERATED.test(token)) continue;
            if (TEST_PATH.test(token)) return token;
        }
    }
    return null;
}

const HOME_OR_ROOT = String.raw`(?:/|~|\.|\.\.|\*|/\*|~/\*?|\./?\*?|\$HOME|\$env:USERPROFILE|[a-z]:[/\\]?\*?)`;
const IRREVERSIBLE = [
    [
        new RegExp(String.raw`(?:^|[;&|(\s])rm\s+(?:-\S+\s+)*-\S*[rR]\S*\s+(?:-\S+\s+)*${HOME_OR_ROOT}(?=\s|$|[;&|])`),
        "deletes a whole folder tree outside any single target",
    ],
    [
        new RegExp(String.raw`remove-item\b(?=[^;|\n]*-recurse)[^;|\n]*\s${HOME_OR_ROOT}(?=\s|$|[;&|])`, "i"),
        "deletes a whole folder tree outside any single target",
    ],
    [/\bgit\s+push\b[^;&|\n]*\s(?:--force(?!-with-lease)|-f\b|\+\S)/, "rewrites the shared history online"],
    [/\bgit\s+reset\s+--hard\b/, "throws away work that was not committed"],
    [/\bgit\s+clean\s+-\S*f/, "deletes files that Git does not keep"],
    [/\b(?:prisma\s+migrate\s+reset|prisma\s+db\s+push\b[^;&|\n]*--(?:force-reset|accept-data-loss)|supabase\s+db\s+reset|rails\s+db:(?:drop|reset)|artisan\s+migrate:(?:fresh|reset))\b/, "erases a database"],
    [/\bterraform\s+destroy\b|\bdocker\s+(?:compose|system)\b[^;&|\n]*(?:down\b[^;&|\n]*\s-v\b|prune\b[^;&|\n]*--volumes)/, "destroys infrastructure or stored data"],
];
const DATABASE_CLIENT = /\b(psql|mysql|mariadb|sqlite3|sqlcmd|supabase|turso|wrangler)\b/i;
const ERASE_SQL = /\b(drop\s+(?:table|database|schema)|truncate\s+(?:table\s+)?\w|delete\s+from\s+[\w."`]+\s*(?:;|["']|$))/i;

function irreversible(command) {
    const bare = stripQuoted(command);
    for (const [pattern, effect] of IRREVERSIBLE)
        if (pattern.test(bare)) return effect;
    if (DATABASE_CLIENT.test(bare) && ERASE_SQL.test(command))
        return "erases data from a database";
    return null;
}

const skipsHooks = (command) => {
    const bare = stripQuoted(command);
    return (
        /(?:^|[;&|(\s])git\s/.test(bare) &&
        (/\s--no-verify(?:\s|$)/.test(bare) || /-c\s+core\.hookspath=/i.test(bare))
    );
};

// ── rules on written content ─────────────────────────────────────────────────
const SECRETS = [
    [/AKIA[0-9A-Z]{16}/, "AWS key"],
    [/aws[_-]?secret[_-]?access[_-]?key\s*[=:]\s*["'][A-Za-z0-9/+=]{40}["']/i, "AWS secret"],
    [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
    [/[sr]k_live_[0-9a-zA-Z]{16,}/, "live Stripe key"],
    [/gh[pousr]_[A-Za-z0-9]{36,}/, "GitHub token"],
    [/github_pat_[A-Za-z0-9_]{50,}/, "GitHub token"],
    [/xox[baprs]-[0-9A-Za-z-]{10,}/, "Slack token"],
    [/AIza[0-9A-Za-z_-]{35}/, "Google key"],
    [/sk-ant-[A-Za-z0-9_-]{20,}/, "Anthropic key"],
    [/sk-(?:proj|svcacct)-[A-Za-z0-9_-]{20,}/, "OpenAI key"],
    [/sb_secret_[A-Za-z0-9_-]{20,}/, "Supabase secret key"],
    [/APP_USR-\d{8,}-\d{6}-[0-9a-f]{32}/, "Mercado Pago token"],
];
const findSecret = (text) => (SECRETS.find(([p]) => p.test(text || "")) || [])[1];
const ENV_FILE = /(^|[/\\])\.env(\.(?!example|sample|template)[\w-]+)*$/i;
const PLACEHOLDER_FILE = /\.(example|sample|template)$/i;

const SKIPS =
    /@pytest\.mark\.(?:skip|xfail)|@unittest\.skip|pytest\.skip\(|\b(?:it|test|describe)\.skip\(|\bx(?:it|describe)\(|@(?:Ignore|Disabled)\b|#\[ignore/g;
const countSkips = (text) => ((text || "").match(SKIPS) || []).length;

function checkEdit({ file, before, after, removed, partial }) {
    if (!isOff("secrets") && !ENV_FILE.test(file) && !PLACEHOLDER_FILE.test(file)) {
        const kind = findSecret(after);
        if (kind)
            return `this puts a ${kind} in ${file}. Keep the value in .env, put only its name in .env.example, and read it from the environment.`;
    }
    if (!isOff("tests") && TEST_PATH.test(file) && !GENERATED.test(file)) {
        const why = "Fix the cause, or ask the person if the test should go.";
        if (removed) return `this deletes the test ${file}. ${why}`;
        if (countSkips(after) > countSkips(before))
            return `this turns off a test in ${file}. ${why}`;
        if (!partial && before.length > 400 && after.length < before.length * 0.4)
            return `this removes most of the test file ${file}. ${why}`;
    }
    return null;
}

// ── one shape for the calls of every tool ────────────────────────────────────
const SHELL = /^(Bash|PowerShell|shell|run_command)$/;
const EDIT =
    /^(Edit|Write|MultiEdit|NotebookEdit|apply_patch|write_file|edit_file|write_to_file|replace_file_content|multi_replace_file_content)$/;
const BROWSER = /browser|playwright|chrome|preview/i;

const readFile = (file) => {
    try {
        return fs.readFileSync(path.resolve(ROOT, file), "utf8");
    } catch {
        return "";
    }
};

function editsOfPatch(patch) {
    const edits = [];
    for (const part of patch.split(/^\*\*\* (?=(?:Add|Update|Delete) File: )/m).slice(1)) {
        const [head, ...body] = part.split(/\r?\n/);
        const [, action, file] = head.match(/^(\w+) File: (.+)$/) || [];
        if (!file) continue;
        const lines = (sign) =>
            body.filter((line) => line.startsWith(sign)).map((line) => line.slice(1)).join("\n");
        // A patch shows only what changes, so its two sides are not whole files.
        edits.push({ file: file.trim(), before: lines("-"), after: lines("+"), removed: action === "Delete", partial: true });
    }
    return edits;
}

function editsOf(name, input) {
    if (name === "apply_patch") return editsOfPatch(String(input.command || input.patch || input.input || ""));
    const file = String(
        input.file_path || input.notebook_path || input.Path || input.TargetFile || input.path || "",
    );
    const whole = input.content ?? input.Content ?? input.CodeContent;
    if (whole !== undefined) return [{ file, before: readFile(file), after: String(whole) }];
    const parts = input.edits || input.ReplacementChunks || [input];
    const pick = (keys) =>
        parts.map((part) => keys.map((key) => part[key]).find((v) => v !== undefined) || "").join("\n");
    return [
        {
            file,
            before: pick(["old_string", "Target", "TargetContent"]),
            after: pick(["new_string", "new_source", "Replacement", "ReplacementContent"]),
            partial: true,
        },
    ];
}

function normalize(tool, payload) {
    const call = payload.toolCall || {};
    const name = String(payload.tool_name || call.name || "");
    const input = payload.tool_input || call.args || {};
    const command = SHELL.test(name) ? [].concat(input.command ?? input.CommandLine ?? "").join(" ") : "";
    return {
        event: payload.hook_event_name || payload.hookEventName || "",
        session: String(payload.session_id || payload.conversationId || "default").replace(/[^\w-]/g, ""),
        name,
        command,
        edits: EDIT.test(name) ? editsOf(name, input) : [],
        failed: callFailed(tool, payload),
        isContinuation: Boolean(payload.stop_hook_active || payload.continuationActive),
        isWaiting: Boolean((payload.background_tasks || []).length) || payload.fullyIdle === false,
        wasInterrupted: Boolean(payload.terminationReason) && payload.terminationReason !== "NO_TOOL_CALL",
    };
}

function callFailed(tool, payload) {
    if (/Failure$/.test(payload.hook_event_name || "") || payload.error) return true;
    const response = payload.tool_response ?? payload.result ?? "";
    if (response && typeof response === "object" && Number(response.exit_code ?? response.exitCode ?? 0) !== 0)
        return true;
    if (tool === "claude") return false; // failures arrive as their own event
    const text = typeof response === "string" ? response : JSON.stringify(response);
    const code = text.match(/exit(?:ed with)?[ _]code["':\s]+(-?\d+)/i);
    return Boolean(code) && code[1] !== "0";
}

// ── before an action ─────────────────────────────────────────────────────────
function judge(call) {
    if (call.command) {
        if (!isOff("verify") && skipsHooks(call.command))
            return ["deny", "this skips the project's checks. Fix what they point out instead."];
        const test = !isOff("tests") && deletedTest(call.command);
        if (test) return ["deny", `this deletes the test ${test}. Fix the cause, or ask the person if the test should go.`];
        const effect = !isOff("danger") && irreversible(call.command);
        if (effect)
            return ["ask", `this ${effect} and may not be reversible. Explain it to the person in plain words and get a clear yes first.`];
        const kind = !isOff("secrets") && findSecret(call.command);
        if (kind) return ["deny", `this command contains a ${kind}. Read it from the environment instead.`];
    }
    for (const edit of call.edits) {
        const reason = checkEdit(edit);
        if (reason) return ["deny", reason];
    }
    return null;
}

// ── evidence that the work was checked ───────────────────────────────────────
const CODE_FILE =
    /\.(py|[cm]?[jt]sx?|vue|svelte|astro|html?|s?css|rs|go|java|kt|swift|dart|cs|cpp|cc|c|h|hpp|php|rb|sql|sh|ps1)$/i;
const CHECK_COMMAND =
    /\b(?:pytest|unittest|vitest|jest|phpunit|rspec|tsc|ruff|mypy|eslint|biome|playwright test|(?:npm|pnpm|yarn|bun|deno)(?: run)? (?:t|test|build|lint|check|typecheck)\b|cargo (?:test|build|check|clippy|run)|go (?:test|build|vet|run)|dotnet (?:test|build|run)|flutter (?:test|analyze|build)|(?:mvn|gradle|gradlew|make) \S|node --(?:test|check)|curl\s|invoke-(?:webrequest|restmethod))/i;
const RUN_PROGRAM =
    /(?:^|[;&|(\n])\s*(?:\w+=\S*\s+|&\s*|time\s+)*["']?(?:[^\s"';&|]*[/\\])?(?:python[\d.]*|py|node|php|ruby|bash|sh)(?:\.exe)?["']?\s+(?:-(?:X\s+\S+|[\w.=-]+)\s+)*["']?([^\s"';&|]+\.(?:py|[cm]?[jt]s|php|rb|sh))/gi;

function isCheck(call) {
    if (BROWSER.test(call.name)) return true;
    if (!call.command) return false;
    if (CHECK_COMMAND.test(stripQuoted(call.command))) return true;
    const programs = [...stripHeredocs(call.command).matchAll(RUN_PROGRAM)];
    return programs.some(([, file]) => !/\.devbureau[/\\]/.test(file));
}

const stateFile = (session) => path.join(STATE_DIR, `${session}.json`);
const loadState = (session) => {
    try {
        return JSON.parse(fs.readFileSync(stateFile(session), "utf8"));
    } catch {
        return {};
    }
};
function saveState(session, state) {
    if (!state.pending) return fs.rmSync(stateFile(session), { force: true });
    fs.mkdirSync(STATE_DIR, { recursive: true });
    fs.writeFileSync(stateFile(session), JSON.stringify(state));
}

function remember(call) {
    const editedCode = !call.failed && call.edits.some(({ file }) => CODE_FILE.test(file));
    if (editedCode) saveState(call.session, { pending: "unchecked" });
    else if (isCheck(call) && loadState(call.session).pending)
        saveState(call.session, call.failed ? { pending: "failed" } : {});
}

function missingEvidence(call) {
    if (isOff("evidence") || call.isWaiting || call.wasInterrupted) return null;
    const { pending } = loadState(call.session);
    saveState(call.session, {});
    if (!pending || call.isContinuation) return null;
    const what =
        pending === "failed"
            ? "the last check after changing the code failed"
            : "code was changed and nothing was run afterwards to check it";
    return `Not done yet: ${what}. Run the project's checks or use the feature as the person would. If it cannot be verified here, say plainly what is unverified and why. Then give the complete final report again, because it replaces the previous one.`;
}

// ── answers in the format of each tool ───────────────────────────────────────
function answerBefore(tool, [decision, why]) {
    const reason = `DevBureau: ${why}`;
    if (tool === "antigravity") return { decision, reason };
    // Codex has no "ask" in hooks: its own approval prompt covers that case.
    if (tool === "codex" && decision === "ask") return null;
    return {
        hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: decision, permissionDecisionReason: reason },
    };
}

function handle(tool, payload) {
    const call = normalize(tool, payload);
    if (call.event === "SessionStart") {
        if (tool === "claude") syncSkills();
        return null;
    }
    if (call.event === "PreToolUse") {
        const verdict = judge(call);
        return verdict && answerBefore(tool, verdict);
    }
    if (/^PostToolUse/.test(call.event)) {
        remember(call);
        return null;
    }
    if (call.event === "Stop") {
        const reason = missingEvidence(call);
        return reason && { decision: tool === "antigravity" ? "continue" : "block", reason };
    }
    return null;
}

// ── skills: .agents/skills is the source, .claude/skills the copy ────────────
const newest = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).reduce((latest, entry) => {
        const full = path.join(dir, entry.name);
        return Math.max(latest, entry.isDirectory() ? newest(full) : fs.statSync(full).mtimeMs);
    }, 0);

function syncSkills(root = ROOT) {
    const copied = [];
    for (const kind of ["skills", "agents"]) {
        const source = path.join(root, ".agents", kind);
        if (!fs.existsSync(source) || !fs.existsSync(path.join(root, ".claude"))) continue;
        for (const name of fs.readdirSync(source)) {
            const from = path.join(source, name);
            const to = path.join(root, ".claude", kind, name);
            const isFolder = fs.statSync(from).isDirectory();
            if (isFolder !== (kind === "skills")) continue;
            const age = (p) => (isFolder ? newest(p) : fs.statSync(p).mtimeMs);
            if (fs.existsSync(to) && age(to) >= age(from)) continue;
            fs.cpSync(from, to, { recursive: true, force: true });
            copied.push(`${kind}/${name}`);
        }
    }
    return copied;
}

// ── Git: the only guard that covers tools without hooks ──────────────────────
function preCommit() {
    if (isOff("secrets")) return 0;
    const git = (...args) => spawnSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 }).stdout || "";
    const files = git("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z").split("\0").filter(Boolean);
    const problems = files.filter((file) => ENV_FILE.test(file)).map((file) => `${file} holds secrets and must stay out of Git (add .env to .gitignore)`);
    for (const file of files.filter((name) => !PLACEHOLDER_FILE.test(name))) {
        const added = git("diff", "--cached", "-U0", "--", file).split("\n").filter((line) => /^\+(?!\+\+ )/.test(line)).join("\n");
        const kind = findSecret(added);
        if (kind) problems.push(`${file} contains a ${kind}`);
    }
    if (!problems.length) return 0;
    console.error(`DevBureau stopped this commit:\n${problems.map((p) => `  - ${p}`).join("\n")}\nMove the value to .env. If it was ever published, replace the key at its provider.`);
    return 1;
}

function main() {
    const mode = process.argv[2];
    if (mode === "pre-commit") process.exit(preCommit());
    if (mode === "sync") {
        const copied = syncSkills();
        console.log(copied.length ? `Updated in .claude: ${copied.join(", ")}` : "Everything is up to date.");
        return;
    }
    let answer = null;
    try {
        answer = handle(mode, JSON.parse(fs.readFileSync(0, "utf8")));
    } catch {
        // A broken guard must not stop the person's work.
    }
    if (answer) console.log(JSON.stringify(answer));
    else if (mode === "antigravity") console.log("{}");
}

if (require.main === module) main();
module.exports = { handle, syncSkills, findSecret };
