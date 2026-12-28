# Motion Decisions — Building One Animation Right

> Adapted from emilkowalski/skills `animate` + `emil-design-eng` (MIT). Run the steps in order: steps 1 and 2 gate everything, and sometimes the right output is zero lines of code.

Two failure modes, the first worse: (1) animating something that shouldn't move; (2) animating the right thing with the wrong ingredients (`ease-in`, `scale(0)`, keyframes on a toast, a sluggish duration). Never present motion as a menu of options: make the call, state the reason in one line, write the code.

## Hard rules

1. **No invented values.** Curves, durations and springs come from the project's tokens or the tables below. Never type a familiar-looking `cubic-bezier(0.4, 0, 0.2, 1)` from memory.
2. **Extend tokens, don't fork them.** If `--ease-out` or a duration scale exists, use it; a parallel system is a defect.
3. **Reduced motion and hover gating ship with the animation**, never as a follow-up.
4. **Cheapest tool that works.** No motion library for a fade.

## 1. Should it animate at all?

| Frequency | Decision |
| --- | --- |
| 100+ times/day (shortcuts, command palette, core navigation) | **No animation. Ever.** |
| Tens of times/day (hover, list navigation, frequent toggles) | Near-imperceptible (fast, subtle) or nothing |
| Occasional (modals, drawers, toasts, menus) | Standard animation |
| Rare / first-time (hero on first visit, onboarding, success, empty state) | Delight budget lives here |

Keyboard-initiated actions are a disqualifier, not a judgment call (Raycast has no open/close animation, and that is correct). If the request fails the gate, say so and offer the non-motion alternative (instant state change, static affordance).

## 2. What is the purpose?

Name one: **Feedback** (the UI heard you) · **Spatial consistency** (where it came from / went) · **State indication** · **Preventing a jarring change** (content would teleport) · **Explanation** (marketing/onboarding) · **Delight** (rare tier only).

Also check function: data the user reads or acts on (charts, tables, prices) does not move for style. Decorative mouse-tracking belongs on a marketing hero, never on a banking chart.

## 3. Pick the tool (stop at the first that fits)

| Need | Tool |
| --- | --- |
| Hover, press, color, class/attribute toggle | CSS transition |
| Entry on mount without JS state | CSS `@starting-style` |
| Predetermined motion that must stay smooth while the page loads | CSS animation (compositor) |
| Programmatic control with CSS performance | WAAPI `element.animate()` |
| Springs, layout animations, exit animations, gesture-driven values | Motion (`motion/react`) |
| Multi-step timelines tied to scroll storytelling, SplitText | GSAP + ScrollTrigger (see `premium-tech-stack`) |
| Scroll-linked progress without a library | CSS `animation-timeline: scroll()/view()` where supported, with a static fallback |

If the task needs a *component* (toast, drawer, dialog, command menu, dropdown), don't hand-roll it: use an accessible headless primitive (see "Libraries" in [interaction-craft.md](interaction-craft.md)), still following the frontend agent's rule of confirming the UI approach with the user.

## 4. Properties

- **`transform` and `opacity` only.** `clip-path` is the sanctioned fourth; animating `height` is tolerated only for accordions.
- **Never `scale(0)`.** Start at `scale(0.9–0.97)` + `opacity: 0`. Nothing real appears from nothing.
- **`transform-origin` at the trigger** for popovers, dropdowns, tooltips (`var(--transform-origin)` in Base UI/Radix). Modals are exempt: they stay centered.
- **Percent translates** (`translateY(100%)`) move by the element's own size; prefer them to hardcoded px.
- **Never drive a child's transform through a CSS variable on the parent**: every descendant recalculates. Set `transform` on the element.
- `scale()` scales children too (text, icons): a feature for press feedback.

## 5. Easing, duration, or a spring

| Situation | Easing |
| --- | --- |
| Entering or exiting | `ease-out` (strong: `--ease-out`) |
| Moving/morphing on screen | `ease-in-out` (strong: `--ease-in-out`) |
| Hover / color change | `ease` |
| Constant motion (marquee, progress) | `linear` |
| Default | `ease-out` |

**Never `ease-in` on UI.** It delays the exact moment the user is watching; `ease-out` at 200ms feels faster than `ease-in` at 200ms. Built-in curves are too weak for deliberate motion: use the tokens, or take a curve from easing.dev / easings.co. Don't hand-roll one.

| Element | Duration |
| --- | --- |
| Press feedback | 100–160ms |
| Tooltips, small popovers | 125–200ms |
| Dropdowns, selects | 150–250ms |
| Modals, drawers, sheets | 200–500ms |
| Toasts | ~400ms `ease` |
| Marketing hero / explanatory | Longer is allowed (≈500–800ms per element), seen once per visit |

UI stays under 300ms. Exit faster than enter (e.g. 250ms in, 200ms out). Perceived speed matters as much as real speed: a faster spinner makes loading feel faster.

**Use a spring instead** for drag with momentum, elements that should feel alive, gestures the user can reverse mid-flight, and decorative pointer tracking:

```js
{ type: "spring", duration: 0.5, bounce: 0.2 }          // Apple-style, easier to reason about
{ type: "spring", mass: 1, stiffness: 100, damping: 10 } // physics, more control
```

Bounce 0.1–0.3, and only for playful or drag-to-dismiss moments. For pointer tracking, smooth the value with `useSpring` instead of binding it raw to the mouse (raw feels artificial).

## 6. Interruption and exit

- **Transitions, not keyframes, for anything triggered rapidly** (toasts, toggles): transitions retarget from the current value; keyframes restart from zero.
- **Springs for gestures**: they carry velocity through an interruption.
- **Exit the way it entered.** Symmetric paths make swipe-to-dismiss obvious.
- **Asymmetric timing where the user decides**: slow on the deliberate phase (hold-to-confirm: 2s linear), snappy on release (200ms ease-out).
- Crossfade that shows two overlapping states despite tuning? Add `filter: blur(2px)` during the transition to fuse them (keep blur < 20px).

## 7. Reduced motion and pointer gating

```css
@media (prefers-reduced-motion: reduce) {
  .element { animation-name: fade; } /* keep opacity, drop movement */
}
@keyframes fade { from { opacity: 0; } }

@media (hover: hover) and (pointer: fine) {
  .card:hover { transform: translateY(-2px); } /* touch fires false hovers on tap */
}
```

Reduced motion means fewer and gentler, not zero: keep opacity/color changes that aid comprehension; remove position, parallax, scale and springs. Also respect `prefers-reduced-transparency` (frostier, solid surfaces) and `prefers-contrast: more`.

## Recipes worth knowing

```css
/* Press feedback — any pressable element */
.button { transition: transform 160ms var(--ease-out); }
.button:active { transform: scale(0.97); }

/* Entry without JS */
.toast {
  transition: opacity 400ms ease, transform 400ms ease;
  @starting-style { opacity: 0; transform: translateY(100%); }
}

/* Image reveal on scroll (one narrative moment, not every image) */
.reveal { clip-path: inset(0 0 100% 0); transition: clip-path 700ms var(--ease-in-out); }
.reveal.is-visible { clip-path: inset(0 0 0 0); }   /* IntersectionObserver, once: true */

/* Hold to confirm a destructive action */
.hold .overlay { clip-path: inset(0 100% 0 0); transition: clip-path 200ms var(--ease-out); }
.hold:active .overlay { clip-path: inset(0 0 0 0); transition: clip-path 2s linear; }
```

Other clip-path uses: tab color transitions (duplicate the tab list, clip the "active" copy), before/after comparison sliders.

## Output

Write the code, then at most a few lines: the gate result (frequency tier + named purpose, and anything rejected), the ingredients (tool, properties, curve, duration/spring), and what needs a feel check on a recording or a real device.
