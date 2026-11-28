---
description: Create or elevate a site/landing page to a professional, award-level standard without generic AI look — niche-driven art direction, design tokens, purposeful motion, stress test and review, with 2 approval checkpoints. Triggers on "create a site", "redesign", "make it premium", "Awwwards", "crie um site", "refatore o visual", "deixa premium", "site profissional", "tá genérico".
---

# /design - Design Engineering Pipeline

$ARGUMENTS

---

## Purpose

Produce sites that look made by a specialist studio for **this** niche, not by an AI. The pipeline separates the decisions that make design generic (picking by habit, animating by default, shipping demo data) from the ones that make it memorable (a concept, one or two signature moments, invisible details done right).

**Agent:** `frontend-specialist` (with `mobile-developer` if the deliverable is a native app).
**Skills loaded per stage** (selective reading, never whole folders): `design-engineering` (craft bar for every stage), `premium-design-orchestrator` (niche, palette, typography, art direction), `frontend-design` (layout, color, typography, UX psychology), `premium-tech-stack` (only when the brief justifies GSAP/smooth scroll/page transitions/video/WebGL), `brand-identity-extractor` (when there is a reference URL or image), `ai-image-generator` (imagery when the client has none), `accessibility-standards`, `web-design-guidelines`.

**Two modes:**

- **NEW**: no site yet (or starting over).
- **ELEVATE**: a working site exists and must become premium. Content, copy and functionality are preserved unless the user says otherwise.

**Two checkpoints with the user:** ① Direction Brief (before any code) · ② Review (before calling it done). Between them, the agent works autonomously against the craft bar.

---

## Stage 0 — Load context

1. If `DESIGN.md` exists at the project root, read it first: its rules override defaults in any skill.
2. Read `.agent/memory/question-preferences.md` (suppressed questions are not asked again).
3. Detect stack from `package.json` / files. No stack and NEW mode → default to the lightest option that fits the scope (`stack-sizing`): static HTML/CSS/JS or Vite for a landing page; Next.js only if the project needs it.

## Stage 1 — Diagnosis (read-only)

**NEW:** extract from the request: niche, audience, single business goal of the page (the one action), content available (real copy, photos, logos, proof), brand assets, references. Missing items that change the whole design (audience, goal, content) become at most 3 strategic questions inside Checkpoint ①, never a separate round.

**ELEVATE:** analyze the whole site before modifying anything:

- Section inventory (purpose of each, what converts, what is filler).
- Current tokens: colors, fonts, spacing, radii, shadows (raw hex count vs tokens).
- Motion inventory and verdict: `design-engineering/motion-audit.md` Pass A + B (too much) + C (missing).
- Generic-AI audit: the 7 Cardinal Sins in `frontend-design/SKILL.md` §9 + the Safe Harbor list in `frontend-specialist.md`.
- Craft gaps: typography (tracking, leading, measure), hierarchy, spacing rhythm, states, mobile baseline (`design-engineering/interaction-craft.md`).
- What already works and must be kept.

If a reference URL/image is given → `brand-identity-extractor` first.

**Reference study (both modes, mandatory):** open 3 real award-level sites for this niche (browser tooling when available, otherwise fetch + screenshots) found through the categories in `premium-design-orchestrator/design-references.md`. For each, write one line per axis: structural idea (how the whole page is organized), signature moment, type treatment, imagery. Cite only what you actually opened. These 3 sites are the bar Stage 6 scores against; citing a category without opening anything does not count.

## Stage 2 — Art direction → ① CHECKPOINT: Direction Brief

**Ambition gate.** Removing AI slop (excess motion, glow, template sections) makes a page clean, not memorable. Restraint frames a bold idea; it is never the idea. The recommended direction must have a **structural idea**: a rule that organizes the whole page around the concept (scroll turns the crown and the page moves through one day; the menu is the table; the portfolio is an index you read like a book). A split hero followed by heading + grid sections is the template skeleton and needs an explicit reason to be chosen. Test: a juror can describe the site in one sentence that fits no other site. At least one alternative must break the page skeleton (radical), even when it is not recommended.

Build the direction from the niche (`premium-design-orchestrator/niche-art-direction.md`, one row), the palette and typography libraries (the niche's section only), and real references (`premium-design-orchestrator/design-references.md` by category; cite real sites, never invent URLs). When the brand fixes nothing, generate the alternatives with the frontend agent's "Draw, don't pick" rule instead of your favorites.

Present ONE message and stop:

```markdown
## Direction Brief — [Project]

**Diagnosis** (ELEVATE) — 3-5 lines: what makes it look generic today, what we keep.

**Concept** — one sentence ("a quiet gallery where the product is the only color").

| | ★ Recommended | Alternative B | Alternative C |
|---|---|---|---|
| Concept | | | |
| Structural idea (whole page) | | | |
| Imagery (source + art direction) | | | |
| Palette (hex + role) | | | |
| Typography (display / body) | | | |
| Composition | | | |
| Signature moment(s) | | | |
| Motion budget | Low / Medium / High | | |
| Real references (opened in Stage 1) | | | |

**Motion plan** (recommended direction) — every animation that will exist:
| Element | Trigger | Frequency | Purpose | Tool | Curve / duration |
Everything not listed does not move.

**Premium stack** — which of GSAP / smooth scroll / page transitions / video / WebGL are used and why (or "none needed").

**Questions** (max 3, only gaps that change the design).
```

Wait for approval or the user's pick. Record the decision in Stage 3.

## Stage 3 — Foundation

Create or update `DESIGN.md` at the project root (sections: Direction · Surfaces · Color · Typography · Spacing & layout · Motion · Interaction · Copy) with the approved concept and tokens:

- Color tokens with roles (bg, surface, text, muted, accent, border) and contrast verified (≥ 4.5:1 body).
- Type scale with size-specific tracking and leading; font loading without layout shift.
- Spacing scale and grid; radius and shadow tokens (one geometry family).
- Motion tokens: `--ease-out`, `--ease-in-out`, `--ease-drawer`, duration scale.
If the project's CLAUDE.md/AGENTS.md doesn't point to DESIGN.md, propose the line `Before building or changing UI, read DESIGN.md.`

**Imagery.** Imagery is half of Content and most of first impression; an image-less site caps around 7/10 however good the code. In order: the client's real photos/video → generated imagery from the brief (`ai-image-generator`: prompts carry the palette hex values, light, lens, material and crop from the brief; test mode first) → code-made imagery (WebGL/3D, canvas) when the concept is the object itself. Stock photography never. Generated images are labeled as such in the review. No API key (the user has a Google AI Pro plan with Flow or the Gemini app, or nothing)? Write the batch anyway and run `--emit-prompts assets/IMAGE-PROMPTS.md`; the page points at those file paths with a designed placeholder (`onerror` fallback) until the user drops the images in, so the build never waits on them.

**Hero variants (NEW mode: mandatory; ELEVATE: when the hero changes).** Build 2-3 genuinely different heroes from the brief's directions with `design-engineering/prototype-variants.md` and let the user pick before building the rest. A text-only pick is not enough for a site meant to impress.

## Stage 4 — Build (static first, motion last)

1. **Static composition:** structure, typography, imagery, spacing and hierarchy. Screenshot it with motion disabled: it must already look finished and premium. If it only looks good when moving, fix the composition, not the motion.
2. **Interaction craft:** press/hover/focus states, popover origins, mobile baseline, all 5 data states where data exists (`frontend-design/state-coverage.md`).
3. **Motion:** implement only the approved motion plan (`motion-decisions.md`, `choreography.md`). Premium-stack pieces only if approved in the brief.
4. Client copy verbatim; no invented metrics or filler text.

## Stage 5 — Hardening

- `design-engineering/stress-test.md`: real-world worst-case content (long PT-BR labels, 320px, 200% zoom, empty/1/many).
- `design-engineering/motion-performance.md`: composite-only properties, no jank during load, LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms.
- Accessibility: reduced motion (gentler, not zero), keyboard and visible focus, contrast, semantic landmarks, alt text.
- `web-design-guidelines` audit; `python .agent/scripts/checklist.py . --selective --change-type style --files <changed files, comma-separated>`.
- Visual check in a browser at 375 / 768 / 1440 when browser tooling is available.
- **Critique rounds (2-3):** screenshot → compare side by side with the 3 references from Stage 1 → list what makes yours weaker (composition, type, imagery, the signature moment) → fix → screenshot again. Stop when a round finds nothing structural, not when the rules pass.

## Stage 6 — Review → ② CHECKPOINT

Self-review honestly, then present. **Scores are calibrated against the Stage 1 references, not against rule compliance**: a rule-clean page with a template skeleton is a 5. Any criterion scored 8+ names the reference it matches or beats and why; no reference, no 8.

```markdown
## Design Review — [Project]

**Screens** — screenshots (desktop + mobile) or the local URL.

| Criterion (as Awwwards juries score) | Evidence | Self-score /10 |
|---|---|---|
| Design (composition, typography, color, craft) | | |
| Usability (clarity, speed, accessibility, mobile) | | |
| Creativity (concept, signature moment) | | |
| Content (copy, imagery, proof) | | |

**Motion audit** — Before | After | Why table for what changed; what was deliberately kept still.
**Template test** — could this be a template? 3 things that make it unmistakably THIS brand.
**Stress test** — what broke and how it was fixed.
**Known limits** — what needs a real device or real content.
```

A score is only as good as its evidence: no evidence, no number. Content gaps (missing real photos or proof) are reported as such, never papered over with stock or invented data.

## Stage 7 — Taste memory

Apply `design-engineering/taste-memory.md`: collect every correction the user made during the session (explicit, silent edits, picks), propose rules for `DESIGN.md`, write only what is approved.

---

## Usage

```text
/design landing page for a boutique law firm in São Paulo
/design elevate the current site — analyze the whole page before changing code
/design hero only — prototype 3 directions
```

## Never

- Code before Checkpoint ①.
- Recommending the template skeleton (split hero + heading/grid sections) without a structural idea; treating restraint as the concept.
- Citing reference categories without opening real sites; self-scoring from rule compliance.
- Scroll reveals on every section, `ease-in` on UI, motion not in the approved plan.
- Premium-stack libraries "because premium sites have them".
- Invented copy, metrics, testimonials or URLs.
- Calling it done without the stress test and Checkpoint ②.
