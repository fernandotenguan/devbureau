---
name: design-engineering
description: Use when building, refactoring or reviewing a site/UI and the result must feel premium instead of generic — before adding or judging any animation, transition, hover/press state, scroll effect or interaction, and before calling a design "done". Also triggers on "make it feel premium", "too static", "too much animation", "feels slow", "polish", "Awwwards", "deixa premium", "tá estático", "animação demais", "tá travando", "acabamento", "refinar a interface", "parece template".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
---

# Design Engineering — Taste, Motion and Craft

> Adapted from [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT, © 2026 Emil Kowalski; license in `LICENSE-emilkowalski-skills`), rewritten for DevBureau's pipeline. The full `/design` flow lives in `.agent/workflows/design.md`; this skill is the craft bar every stage of it is judged against.

## The failure this skill exists to stop

Agents confuse **more** with **premium**. Left alone they fade every section in on scroll, put `scale(1.05)` + glow on every card, reach for `ease-in` on exits, ship a 600ms dropdown and install three motion libraries for a landing page. Each piece is defensible alone; together the page feels slow, noisy and exactly like every other AI site. A static page that is excellent beats an animated page that is ordinary.

**Premium = a strong static composition + a few motions that each earn their place + invisible details done right.**

## Three beliefs

1. **Taste is trained, not innate.** Decide by reasons you can state (frequency, purpose, hierarchy), never by "it looks cool".
2. **Unseen details compound.** Correct `transform-origin`, press feedback, tabular numbers, a curve with punch: nobody notices one, everybody feels all of them.
3. **Restraint frames the bold idea; it is not the idea.** Motion budget goes to one or two moments the visitor remembers, not spread thin across the page. A page that is only restrained, on a template skeleton, reads as "common" (see the second pressure scenario).

## Selective Reading (load only what the task needs)

| File | Load when |
| --- | --- |
| [motion-decisions.md](motion-decisions.md) | Adding or changing ANY animation: gate → purpose → tool → properties → easing/duration/spring → interruption → reduced motion |
| [choreography.md](choreography.md) | 2+ elements move on the same event: hero entrance, staggered list, view swap |
| [motion-audit.md](motion-audit.md) | Reviewing existing motion: too much, missing, or badly built. Includes the review table format |
| [motion-performance.md](motion-performance.md) | Anything stutters, drops frames, or you are choosing between CSS/WAAPI/JS |
| [interaction-craft.md](interaction-craft.md) | Buttons, popovers, tooltips, drag/swipe, mobile web feel, materials, display typography |
| [stress-test.md](stress-test.md) | Before calling a component or page done: worst-case data (long names, empty, 1, 1,000+) |
| [taste-memory.md](taste-memory.md) | End of a design session, or the user corrected a design choice: write it to the project's `DESIGN.md` |
| [prototype-variants.md](prototype-variants.md) | The direction can't be settled in words: build 2-5 genuinely different variants behind a picker |
| [motion-vocabulary.md](motion-vocabulary.md) | The user (or you) describes an effect without its name ("aquele efeito que...") |

Related skills (do not duplicate them): `frontend-design` (layout, color, typography, UX psychology), `premium-design-orchestrator` (niche → palette, typography, art direction), `premium-tech-stack` (GSAP, smooth scroll, page transitions, video, WebGL when the direction calls for them), `hover-effects` (pointer recipes), `accessibility-standards`, `web-design-guidelines` (post-build audit).

## The core decision (memorize this, details in motion-decisions.md)

```text
1. Should it animate?   Frequency: 100+/day or keyboard-triggered → NO. Tens/day → near-imperceptible or nothing.
                        Occasional → standard. Rare/first-time → delight budget.
2. Why?                 Name it: feedback · spatial consistency · state indication · preventing a jarring change
                        · explanation · delight (rare tier only). Can't name it → don't build it.
3. Cheapest tool        CSS transition → @starting-style → CSS animation → WAAPI → Motion → GSAP (timelines/scroll storytelling).
4. Properties           transform + opacity (clip-path allowed). Never width/height/top/left/margin.
5. Curve & time         Enter/exit ease-out · on-screen move ease-in-out · hover/color ease · never ease-in on UI.
                        UI ≤ 300ms (modals/drawers/sheets/toasts up to 500ms). Marketing hero may run longer, once.
6. Ships with           prefers-reduced-motion (gentler, not zero) + hover gated by (hover: hover) and (pointer: fine).
```

Token set to extend (never fork an existing token system):

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* UI enter/exit */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* on-screen movement */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* sheets, drawers */
```

## Marketing site vs product UI

| | Marketing / landing / portfolio | Product UI / dashboard / app |
| --- | --- | --- |
| Delight budget | 1-2 signature moments (hero, one storytelling section) | Rare moments only (onboarding, success) |
| Scroll reveals | Hero + at most one narrative section. **Never every section** | None |
| Durations | Hero entrance up to ~600ms per element, 100-150ms stagger | ≤ 300ms, 30-80ms stagger, total ≤ 300ms |
| Smooth scroll / page transitions / WebGL | Only if the direction brief justifies it (see `premium-tech-stack`) | No |
| Hover | Expressive on the few primary CTAs | Color/opacity only, ≤ 150ms |

## Never ship (automatic rejection)

| Never | Instead |
| --- | --- |
| Fade/slide-in on every section | Hero entrance + one narrative moment; the rest is simply there |
| `transition: all` | Name exact properties |
| `ease-in` on any UI motion; built-in `ease` on a deliberate one | `--ease-out` / `--ease-in-out` |
| `scale(0)` entrance | `scale(0.95)` + `opacity: 0` |
| Animation on keyboard shortcuts / 100+ per day actions | No animation |
| Popover scaling from center | `transform-origin` at the trigger (modals stay centered) |
| Parent entrance AND staggered children | One entrance per container |
| Uniform `delay: i * 0.1` | Non-uniform, by importance; product UI total ≤ 300ms |
| Infinite pulse/glow/float on persistent elements | Run once, or static end state |
| Ungated `:hover` motion; missing reduced-motion | Ship both with the animation |
| Count-up numbers / charts redrawing on every load | Animate only real value changes |
| Scroll hijacking that changes native scroll speed on content sites | Native scroll; smooth scroll only when the brief justifies it, with reduced-motion off-switch |

## Feel can't be judged from code

When the result depends on feel (a crossfade, a spring's bounce, a stagger reading as a wave or a queue), say so and name the check: play at 2-5× duration or in the DevTools Animations panel, step frame by frame, test touch on a real phone, look again with fresh eyes. Never claim "it feels right" from reading code.

## Pressure scenario (writing-skills RED evidence)

Observed before this skill existed: the kit itself instructed "STATIC DESIGN IS FAILURE", "all sections must have scroll-triggered entrance animations", "leaving = ease-in", and "every premium site MUST contain the 5 Pillars" (GSAP, smooth scroll, page transitions, video, Three.js). An agent following those rules on a landing-page refactor produces exactly the over-animated, template-feeling result the user asked to avoid ("sem simplesmente encher a página de animações"). The gate, the marketing/product split and the "Never ship" table above target those rationalizations directly.

**Second scenario (first GREEN run, 2026-11-26):** with this skill applied, `/design` built a fictional watchmaker landing page. It was rule-clean: low motion budget, one accent, live dial, stress-tested. The agent self-scored 8/8/8/5; the user judged it "muito comum", a 5. The causes were:

- a split hero followed by heading + grid sections (the template skeleton);
- no real imagery;
- the safest direction recommended;
- reference categories cited without opening any site;
- one visual check.

Over-correcting slop into timidity is the second failure mode. `/design` now carries an ambition gate (structural idea + one radical alternative), a mandatory reference study, an imagery stage, critique rounds and scores calibrated against real references.
