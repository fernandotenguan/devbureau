# Taste Memory — Corrections Become Rules in DESIGN.md

> Adapted from emilkowalski/skills `learn-taste` (MIT). Every correction the user makes is taste the agent didn't have. If it isn't written down, the next session repeats the mistake.

`DESIGN.md` at the **project root** is the project's design source of truth: tokens and the rules learned from the user. It is created by `/design` (Foundation stage) and grows here. It is different from `.agent/memory/` (kit-level lessons): DESIGN.md is about this product's look and feel.

## Hard rules

1. **Only the user's taste.** Every rule traces to something the user said, edited or confirmed. Never add a rule because it "seems like good practice": that's your taste, the thing being corrected.
2. **Never invent a why.** No reason given → propose one marked *inferred* and ask.
3. **Propose, then stop.** Write only what the user approves (`write all` / `write 1, 3`).
4. **A check beats a sentence.** If a violation is matchable in code (raw hex instead of token, banned value, forbidden property), propose a lint rule, token restriction or test, plus a one-line rule for the why.
5. **Write for an agent that wasn't here.** Name the component class, the value, the token, the file. No "like we discussed".

## Phase 1 — Collect

Read the whole session. Five signals: explicit correction ("no, shadow, not a border") · silent edit (user changed `400` → `200` in a file you wrote) · repeated nudge (record where they landed, not the steps) · revert/rejection (picked variant B; deleted what you added) · confirmed non-obvious choice. Skip functional bugs, one-screen content, and corrections to your understanding of the task.

## Phase 2 — Filter

```
Would a fresh agent building a DIFFERENT component make the same mistake?
├── No  → Skipped (one-off)
└── Yes → Existing rule in DESIGN.md / CLAUDE.md / AGENTS.md?
          ├── Same rule → it failed: rewrite it stricter (a number, a token, "never")
          ├── Contradicts → Conflict: show both, the user picks
          └── None → matchable in code? → Check candidate (+ one-line rule)
                     user said "everywhere"? → ask if it is global or project-only
```

## Phase 3 — Generalize at the right level

| Level | Example | Verdict |
| --- | --- | --- |
| Instance | "The pricing card gets a shadow, not a border" | Too narrow |
| Class | "Raised surfaces (cards, popovers, menus) use `shadow-raised`, never a solid border" | **Write this** |
| Universal | "Never use borders" | Too broad (breaks inputs, tables) |

Strict wording ("always", "never", values, tokens). Self-test: reading only the rule and its why, would an agent that knows nothing else produce what the user wanted?

## Phase 4 — Where it goes

Default: `DESIGN.md` under the matching section: **Direction · Surfaces · Color · Typography · Spacing & layout · Motion · Interaction · Copy**. If a section passes ~40 lines and matters only to some tasks (motion rules don't matter for a settings form), move it to a project skill and leave a one-line pointer. Make sure it's read: if the project's CLAUDE.md/AGENTS.md doesn't mention it, propose adding `Before building or changing UI, read DESIGN.md.`

```md
## Surfaces

- **Raised surfaces (cards, popovers, menus) use `shadow-raised`, never a solid border.**
  Why: a solid border looks flat and heavy; a semi-transparent shadow separates the surface and adapts to both themes.
  <!-- 2026-11-12: "no, semi-transparent shadow, not a border" -->
```

## Report format

| # | You said | Rule | Why (user's / *inferred*) | Where |
| --- | --- | --- | --- | --- |

Then: **Needs your answer** (each inferred why, ambiguous level, global-or-project) · **Conflicts** · **Make it a check** (exact config and what it would flag today; never fix existing violations without asking) · **Skipped** (one line each). Close with: "Say `write all` or `write 1, 3`." No corrections in the session? Say so in one line: that's a good result.

`prune` mode: read DESIGN.md and propose merges for duplicates, fixes for contradictions, stricter wording for vague rules, same propose-then-stop rule.
