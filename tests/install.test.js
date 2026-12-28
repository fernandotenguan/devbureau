"use strict";
const { describe, it, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { spawnSync, execFile } = require("node:child_process");

// Inside a Git hook these point at the repository being committed, and the
// throwaway repositories below would write to its index.
for (const name of Object.keys(process.env)) if (name.startsWith("GIT_")) delete process.env[name];

const CLI = path.join(__dirname, "../bin/devbureau.js");
const folders = [];
after(() => folders.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));

function project(files = {}, { git = true } = {}) {
    const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), "devbureau-install-")));
    folders.push(root);
    if (git) spawnSync("git", ["init", "-q"], { cwd: root });
    const at = (file) => path.join(root, file);
    const put = (file, text) => {
        fs.mkdirSync(path.dirname(at(file)), { recursive: true });
        fs.writeFileSync(at(file), text);
    };
    for (const [file, text] of Object.entries(files)) put(file, text);
    return {
        put,
        at,
        has: (file) => fs.existsSync(at(file)),
        read: (file) => fs.readFileSync(at(file), "utf8"),
        json: (file) => JSON.parse(fs.readFileSync(at(file), "utf8")),
        run: (...args) =>
            new Promise((resolve, reject) =>
                execFile(process.execPath, [CLI, ...args], { cwd: root }, (error, stdout, stderr) =>
                    stderr ? reject(new Error(stderr)) : resolve({ status: error ? error.code : 0, stdout }),
                ),
            ),
        snapshot: () =>
            Object.fromEntries(
                fs.readdirSync(root, { recursive: true, withFileTypes: true })
                    .filter((e) => e.isFile() && !path.relative(root, e.parentPath || e.path).startsWith(".git" + path.sep) && path.basename(e.parentPath || e.path) !== ".git")
                    .map((e) => path.join(e.parentPath || e.path, e.name))
                    .map((f) => [path.relative(root, f), fs.readFileSync(f, "utf8")]),
            ),
    };
}

describe("installer", { concurrency: 4 }, () => {
    it("changes nothing when asked for help or given an option it does not know", async () => {
        const p = project({ "notes.txt": "mine" });
        const before = p.snapshot();
        for (const args of [["init", "--help"], ["update", "-h"], ["uninstall", "help"], ["add", "teams", "--help"], ["--help"]])
            assert.equal((await p.run(...args)).status, 0, args.join(" "));
        for (const args of [["init", "--dryrun"], ["init", "--path", "elsewhere"], ["uninstall", "--force"], ["add", "teams", "--dry-run"]])
            assert.equal((await p.run(...args)).status, 1, args.join(" "));
        assert.deepEqual(p.snapshot(), before);
        assert.ok(!p.has(".git/hooks/pre-commit"));
    });

    it("a new folder gets every tool's files, and a second run changes nothing", async () => {
        const p = project();
        assert.equal((await p.run("init")).status, 0);
        for (const file of [
            "AGENTS.md", "CLAUDE.md", "GEMINI.md", ".agents/skills/design/SKILL.md", ".claude/skills/design/SKILL.md",
            ".agents/agents/reviewer.md", ".claude/agents/reviewer.md", ".codex/agents/reviewer.toml",
            ".claude/settings.json", ".codex/hooks.json", ".agents/hooks.json", ".git/hooks/pre-commit",
        ]) assert.ok(p.has(file), file);
        assert.match(p.read("CLAUDE.md"), /^@AGENTS\.md$/m);
        assert.match(p.read(".gitignore"), /^\.env$/m);
        assert.ok(!p.has(".cursor"), "no files for tools that do not need them");
        const first = p.snapshot();
        await p.run("update");
        assert.deepEqual(p.snapshot(), first);
        assert.equal((await p.run("doctor")).status, 0);
    });

    it("the person's own files survive install, update and uninstall", async () => {
        const settings = { model: "x", permissions: { allow: ["Bash(npm test)"] }, hooks: { Stop: [{ hooks: [{ type: "command", command: "mine" }] }] } };
        const mine = {
            "AGENTS.md": "# Mine\n\nKeep this.\n",
            "CLAUDE.md": "My notes.\n",
            ".claude/settings.json": `${JSON.stringify(settings, null, 2)}\n`,
            ".claude/skills/own/SKILL.md": "own",
            ".gitignore": "node_modules\n",
        };
        const p = project(mine);
        await p.run("init");
        assert.match(p.read("AGENTS.md"), /^# Mine\n\nKeep this\.\n\n<!-- devbureau:start -->/);
        assert.equal(p.json(".claude/settings.json").hooks.Stop.length, 2);
        await p.run("update");
        assert.equal(p.json(".claude/settings.json").hooks.Stop.length, 2, "no duplicates");
        await p.run("uninstall");
        for (const file of Object.keys(mine).filter((f) => f !== ".gitignore")) assert.equal(p.read(file), mine[file], file);
        assert.ok(!p.has(".devbureau") && !p.has(".agents") && !p.has(".codex") && !p.has("GEMINI.md"));
        assert.ok(!p.has(".git/hooks/pre-commit"));
    });

    it("a guide the person changed is kept, unless forced", async () => {
        const p = project();
        await p.run("init");
        const file = ".agents/skills/design/SKILL.md";
        p.put(file, "changed");
        await p.run("update");
        assert.equal(p.read(file), "changed");
        await p.run("update", "--force");
        assert.notEqual(p.read(file), "changed");
    });

    it("a CLAUDE.md that already imports AGENTS.md is left alone", async () => {
        const p = project({ "CLAUDE.md": "@AGENTS.md\n\nMore.\n" });
        await p.run("init");
        assert.equal(p.read("CLAUDE.md"), "@AGENTS.md\n\nMore.\n");
    });

    it("invalid settings are reported and never overwritten", async () => {
        const p = project({ ".claude/settings.json": "{ broken" });
        assert.match((await p.run("init")).stdout, /settings\.json/);
        assert.equal(p.read(".claude/settings.json"), "{ broken");
    });

    it("someone else's pre-commit is not replaced", async () => {
        const p = project();
        p.put(".git/hooks/pre-commit", "#!/bin/sh\nmine\n");
        await p.run("init");
        await p.run("uninstall");
        assert.equal(p.read(".git/hooks/pre-commit"), "#!/bin/sh\nmine\n");
    });

    it("tools in use get a pointer; others only on request", async () => {
        const p = project({ ".clinerules/own.md": "mine", ".cursor/x": "1" });
        await p.run("init", "--target=zed");
        assert.match(p.read(".clinerules/devbureau.md"), /AGENTS\.md/);
        assert.match(p.read(".cursor/rules/00-core.mdc"), /^---\n[\s\S]*alwaysApply: true/);
        assert.ok(p.has(".rules") && !p.has(".roorules"));
        await p.run("uninstall");
        assert.ok(!p.has(".clinerules/devbureau.md") && !p.has(".cursor/rules/00-core.mdc") && p.has(".clinerules/own.md"));
    });

    it("version 3 is replaced without losing what the person changed", async () => {
        const sha = (text) => createHash("sha256").update(text).digest("hex");
        const generated = "# CLAUDE.md — DevBureau Rules\n> Auto-generated from .agent/rules/DEVBUREAU.md. Do not edit manually — run sync_ide.py to update.\n";
        const old = { hooks: { PreToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: "python .agent/scripts/hook_guard.py" }] }] }, permissions: { allow: ["Bash(python .agent/scripts/x.py)", "Bash(ls)"] } };
        const p = project({
            ".agent/agents/debugger.md": "shipped",
            ".agent/scripts/__pycache__/x.pyc": "cache",
            ".agent/skills/mine/SKILL.md": "customized",
            ".agent/memory/lessons.md": "a lesson",
            ".claude/CLAUDE.md": generated,
            ".cursorrules": generated,
            ".claude/settings.json": JSON.stringify(old),
            ".devbureau-version": "3.43.0",
            ".devbureau-manifest.json": JSON.stringify({ ".agent/agents/debugger.md": sha("shipped"), ".agent/skills/mine/SKILL.md": sha("original") }),
        });
        const before = p.snapshot();
        await p.run("update", "--dry-run");
        assert.deepEqual(p.snapshot(), before, "a simulation changes nothing");
        await p.run("update");
        assert.ok(!p.has(".agent/agents") && !p.has(".agent/scripts") && !p.has(".claude/CLAUDE.md") && !p.has(".devbureau-manifest.json"));
        assert.equal(p.read(".agent/skills/mine/SKILL.md"), "customized");
        assert.equal(p.read(".agent/memory/lessons.md"), "a lesson");
        assert.ok(!p.read(".claude/settings.json").includes(".agent/"));
        assert.deepEqual(p.json(".claude/settings.json").permissions.allow, ["Bash(ls)"]);
    });

    it("optional guides are added and removed by name or group", async () => {
        const p = project();
        await p.run("init");
        await p.run("add", "humanizer");
        assert.ok(p.has(".agents/skills/humanizer/SKILL.md") && p.has(".claude/skills/humanizer/SKILL.md"));
        await p.run("add", "teams");
        await p.run("update");
        assert.ok(p.has(".agents/skills/squad-forge/SKILL.md") && p.has(".agents/skills/humanizer/SKILL.md"));
        await p.run("remove", "teams");
        assert.ok(!p.has(".agents/skills/squad-forge") && !p.has(".claude/skills/squad-forge") && p.has(".agents/skills/humanizer"));
        assert.equal((await p.run("add", "nothing-like-this")).status, 1);
    });

    it("a folder without Git works", async () => {
        const p = project({}, { git: false });
        assert.equal((await p.run("init")).status, 0);
        assert.equal((await p.run("doctor")).status, 0);
    });

    it("the installed commands reach the guard from any folder and shell", async () => {
        const p = project({}, { git: false });
        await p.run("init");
        p.put("src/deep/x.txt", "");
        const commands = {
            codex: p.json(".codex/hooks.json").hooks.PreToolUse[0].hooks[0].command,
            antigravity: p.json(".agents/hooks.json").devbureau.PreToolUse[0].hooks[0].command,
        };
        const input = JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "git commit --no-verify" } });
        const shells = process.platform === "win32" ? ["cmd.exe", "powershell.exe"] : ["/bin/sh"];
        for (const command of Object.values(commands))
            for (const shell of shells)
                for (const folder of ["", ".agents", "src/deep"]) {
                    const run = spawnSync(command, { cwd: p.at(folder), shell, input, encoding: "utf8" });
                    assert.match(run.stdout, /"deny"/, `${shell} in ${folder}: ${run.stderr}`);
                }
    });
});
