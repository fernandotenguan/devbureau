"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const REPO = path.resolve(__dirname, "..");
const walk = (dir) =>
    fs.readdirSync(path.join(REPO, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
const read = (file) => fs.readFileSync(path.join(REPO, file), "utf8").replace(/\r\n/g, "\n");
const files = [...walk("kit"), ...walk("extras")];
const pages = files.filter((f) => f.endsWith(".md"));
const skills = files.filter((f) => /^(kit\/skills\/[^/]+|extras\/[^/]+\/[^/]+)\/SKILL\.md$/.test(f));
const head = (file) => (read(file).match(/^---\n([\s\S]*?)\n---\n/) || [])[1] || "";
const field = (file, name) => ((head(file).match(new RegExp(`^${name}:\\s*(.+)$`, "m")) || [])[1] || "").replace(/^["']|["']$/g, "");

test("the rules every tool loads stay short", () => {
    const rules = read("kit/AGENTS.md");
    assert.ok(rules.split("\n").length < 100);
    assert.ok(Buffer.byteLength(rules) < 12_000);
});

test("the map lists exactly the guides that ship", () => {
    const mapped = [...read("kit/AGENTS.md").matchAll(/\.agents\/skills\/([\w-]+)\/SKILL\.md/g)].map((m) => m[1]).sort();
    assert.deepEqual(mapped, fs.readdirSync(path.join(REPO, "kit/skills")).sort());
});

test("every guide has a name equal to its folder and a real description", () => {
    const names = skills.map((file) => {
        const folder = path.basename(path.dirname(file));
        assert.equal(field(file, "name"), folder, file);
        assert.ok(field(file, "description").length > 40, file);
        return folder;
    });
    assert.equal(new Set(names).size, names.length, "two guides with the same name");
});

test("guides of the core are found in English and in Portuguese", () => {
    for (const file of skills.filter((f) => f.startsWith("kit/")))
        assert.match(field(file, "description"), /[ãçõáéíóúâêô]| (?:o|a|um|uma|de|no|esse|quero) /, file);
});

test("reviewers cannot edit what they review", () => {
    for (const file of walk("kit/agents")) assert.match(field(file, "disallowedTools"), /Edit.*Write/, file);
});

test("links and paths point to files that exist", () => {
    const owner = Object.fromEntries(skills.map((file) => [path.basename(path.dirname(file)), path.dirname(file)]));
    for (const file of pages) {
        const text = read(file);
        const prose = text.replace(/```[\s\S]*?```/g, "");
        for (const [, link] of prose.matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g))
            assert.ok(fs.existsSync(path.join(REPO, path.dirname(file), link)), `${file} -> ${link}`);
        for (const [, skill, rest] of text.matchAll(/\.agents\/skills\/([\w-]+)\/([\w./-]*\w)/g))
            assert.ok(owner[skill] && fs.existsSync(path.join(REPO, owner[skill], rest)), `${file} -> ${skill}/${rest}`);
    }
});

test("nothing points to the structure used before version 4", () => {
    for (const file of files.filter((f) => /\.(md|py|js)$/.test(f) && f !== "kit/hook.js")) {
        const text = read(file);
        assert.doesNotMatch(text, /DEVBUREAU\.md|@\[skills\/|SCRIPTS_REGISTRY|\.agent\/(?!memory\/|')/, file);
    }
});

test("user documents exist in both languages with the same sections", () => {
    const sections = (file) => read(file).split("\n").filter((l) => /^##+ /.test(l)).map((l) => l.match(/^#+/)[0].length);
    for (const [en, pt] of [["README.md", "README_pt-BR.md"], ["USER_GUIDE.md", "GUIA_DO_USUARIO.md"]])
        assert.deepEqual(sections(en), sections(pt), `${en} and ${pt}`);
    for (const file of ["README.md", "README_pt-BR.md", "USER_GUIDE.md", "GUIA_DO_USUARIO.md", "KIT_MASTER_RULES.md", "AGENTS.md"])
        for (const [, link] of read(file).matchAll(/\]\((?!https?:|#)([^)#\s]+)/g))
            assert.ok(fs.existsSync(path.join(REPO, link)), `${file} -> ${link}`);
});

test("both READMEs name and count the guides that ship", () => {
    const shipped = fs.readdirSync(path.join(REPO, "kit/skills"));
    for (const [file, word] of [["README.md", "guides"], ["README_pt-BR.md", "guias"]]) {
        const map = read(file).match(/```mermaid([\s\S]*?)```/)[1];
        assert.match(map, new RegExp(`\\b${shipped.length} ${word}\\b`), `${file}: wrong number of guides`);
        for (const guide of shipped) assert.ok(map.includes(guide), `${file} does not show ${guide}`);
    }
});

test("what the guides send the person to in PROJECT.md is in its template", () => {
    const template = read("kit/skills/start-project/PROJECT-template.md");
    for (const heading of ["## Ideas for later", "## Ownership and rights"]) assert.ok(template.includes(heading), heading);
});
