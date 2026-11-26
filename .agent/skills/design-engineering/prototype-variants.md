# Prototype Variants — Diverge, Then Let the User Pick

> Adapted from emilkowalski/skills `prototype` (MIT). Use when a design question can't be settled in words (the hero, the pricing card, the nav), typically inside `/design` between the Direction Brief and the build.

The whole value is **divergence**: three tints of the same idea teach the user nothing. Each variant must be a direction you could defend shipping on its own. Divergence never lowers the craft bar: every variant meets [motion-decisions.md](motion-decisions.md).

## Hard rules

1. **Never touch production code while exploring.** Variants live in an isolated surface; only the winner is integrated.
2. **Each variant diverges on a named axis**: layout, density, personality, motion story, interaction model, typographic voice. Two variants differing only in accent color or copy are one variant.
3. **Every variant fully works**: real interactions, real motion, the client's real copy (or product-shaped placeholder copy, never lorem ipsum).
4. **The picker is chrome, not a contestant**: neutral, identical in every project.
5. **Clean up after the choice** unless the user asks to keep the prototypes.

## Workflow

1. **Scope** one piece per run. "The whole site" → pick the highest-leverage piece (usually the hero), say why, offer the rest as follow-ups.
2. **Recon**: stack, tokens (colors, radii, spacing, fonts, easing), personality, surrounding context. Variants use the project's tokens so each could ship tomorrow.
3. **Choose directions**: default 3, max 5. Name each by its direction ("Editorial", "Quiet", "Kinetic", "Dense"), never "Option A". State each axis before coding.
4. **Build the harness**:
   - With a dev server: an isolated route (`/prototypes/<slug>`), one file per variant, nothing imported into production.
   - Without a project: one self-contained HTML file.
   - Render **one variant at a time, full size, in realistic context** (a hero needs the nav above and the next section below). No side-by-side thumbnails: they distort scale.
   - Picker: fixed bottom-center segmented control with the variant names; keys `1–5` and `←/→` switch; selection persisted in the URL (`?v=editorial`); **instant switch with no animation** (flipping is a high-frequency action).
5. **Verify** every variant renders, every interaction responds, console is clean; screenshot each if browser tooling exists.
6. **Present and stop**:

| # | Variant | Axis | Right choice when | Its cost |
| --- | --- | --- | --- | --- |
| 1 | Editorial | Oversized serif, generous whitespace | The brand needs authority | Eats vertical space |
| 2 | Kinetic | Type-driven motion as the signature | Audience rewards boldness | Highest motion budget |

Close with the URL or file path and the keys to flip. On the user's pick: integrate the winner into production code, delete the prototype surface, and record the choice (and why) in `DESIGN.md` via [taste-memory.md](taste-memory.md).
