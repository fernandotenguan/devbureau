# Choreography — When Several Things Move Together

> Adapted from emilkowalski/skills `choreograph` (MIT). Single-animation ingredients live in [motion-decisions.md](motion-decisions.md); this file is about order, overlap and stillness.

Agents choreograph by adding: every child gets `delay: i * 0.1`, the panel slides in and then its items trickle in. Each piece is smooth; together the user waits for the interface to finish performing. Good choreography is mostly **cutting moving parts and running the rest in parallel**. Sequence only when order carries meaning. Done right it reads as one gesture (a wave); done wrong it reads as a queue.

## Hard rules

1. **One entrance per container.** If the panel slides in, its content is already there. Never animate a parent's entrance and stagger its children.
2. **No stagger on high-frequency or keyboard UI** (menus, dropdown items, tab content, list rows opened many times a day).
3. **Uniform stagger is forbidden.** Same delay, distance, duration and easing for every item moves like a metronome. Vary by importance.
4. **Never block interaction.** Everything visible is clickable now.
5. **Survive interruption.** Re-triggering mid-sequence must not stack or replay out of order.

## Step 1 — Cast the elements

| Role | What | Treatment |
| --- | --- | --- |
| **Lead** | The one thing to notice (headline, new view, acted-on item) | Moves first, travels most |
| **Support** | Follows the lead (subtitle, CTAs, rest of list) | Shorter, smaller motion |
| **Decoration** | Pills, badges, accents, dividers | Fade only, or nothing |
| **Static** | Everything else, including containers whose content animates | Doesn't animate |

Two candidates for Lead means a hierarchy problem motion can't solve: say so.

## Step 2 — Relationship for each pair

```
Same visual object or same moment? → TOGETHER (same start, same timing family)
Order carries meaning (reading order, cause → effect)?
├── No  → TOGETHER (order without meaning is just delay)
└── Yes → Would both at once look broken (overlap, passing through, two rich views)?
          ├── Yes → SEQUENCE (second starts just before the first ends)
          └── No  → OVERLAP (a stagger)
CARRY: can't control a child directly (shared layout)? Animate the parent; children ride along.
```

- **Leaving elements stop taking space immediately** so siblings close the gap while it fades (Motion `AnimatePresence mode="popLayout"`, or `position: absolute` before animating out).
- **View swaps in one container are crossfades** (`popLayout`), not "wait, then enter".
- **Sub-animations of one component share a timing family** (`MotionConfig` or one shared custom property).

## Stagger budgets

| Context | Step between items | Entrance per item | Total |
| --- | --- | --- | --- |
| Product UI | 30–80ms | ≤ 250ms | ≤ ~300ms; stagger only the first handful |
| Marketing hero / first visit | 100–150ms | 500–600ms | Reads as a wave, seen once per visit |

Order follows importance, not DOM order (headline + first line can share beat 0). Lead slides furthest, support less, decoration only fades. Shrinking delays read organic; equal gaps read mechanical. Direction follows reading direction, or radiates from the point of interaction.

## Sync to moments, adapt to change

- Secondary motion hooks onto a moment of the lead (start, impact, settle), not a delay that "looks about right". Accents land in the last ~20% of the lead's timeline.
- A repeat action skips the buildup.
- Scale duration with distance: `clamp(0.15s, Δheight / 500, 0.27s)` for container resizes. Small elements need a bit more bounce than large ones to read as alive.
- Forward moves content left (new enters from the right); back is the mirror. Pass direction to exits (`custom` on `AnimatePresence` and the child).
- **Exits are simultaneous, shorter and simpler.** Never reverse-stagger on close.

## Hero entrance template (marketing)

| Element | Role | Starts | Duration | Motion |
| --- | --- | --- | --- | --- |
| Headline | Lead | 0ms | 600ms | fade + 12–24px rise, or line/word mask reveal |
| Subhead | Support | 100ms | 500ms | fade + 8px rise |
| CTAs | Support | 180ms | 450ms | fade + 6px rise |
| Eyebrow / badges | Decoration | 0ms | 400ms | fade only |
| Nav, background | Static | — | — | — |

Everything below the hero: **no entrance**, unless the Direction Brief names it as the one narrative moment.

## Attention loops and reduced motion

Idle invitations (a hint that taps, an icon that wiggles) wait ~2.5s before the first run, repeat rarely (~6s), stop during interaction. Under `prefers-reduced-motion`, collapse the choreography: drop delays and movement, keep opacity, show the group together.

## Implementation

CSS per-item `--delay` with `animation-fill-mode: both` for one-shot entrances · Motion variants with `delayChildren: stagger(...)` (supports `from` and `ease` for non-uniform delays) for stateful groups · `useAnimate` only when coordinating across several events and awaiting completion · GSAP timeline for scroll-tied storytelling.

## Output

Part 1 timeline table (element, role, start, duration, motion, relationship) · Part 2 up to 5 elements you deliberately kept still and why · Part 3 the exact moment to scrub on a recording to judge whether it reads as a wave.
