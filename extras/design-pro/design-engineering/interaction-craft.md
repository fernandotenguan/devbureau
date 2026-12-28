# Interaction Craft — The Invisible Details

> Adapted from emilkowalski/skills `emil-design-eng`, `apple-design`, `gestures`, `mobile-native`, `pick-ui-library` and the UI cheatsheet (MIT). These are the details users never name but always feel.

## Component polish

| Problem | Fix |
| --- | --- |
| Button feels unresponsive | `:active { transform: scale(0.97) }`, 100–160ms `--ease-out`; feedback on pointer-down, never only on `click` |
| Popover grows from the wrong spot | `transform-origin` at the trigger; modals stay centered |
| Toolbar tooltips feel slow | Delay the first tooltip; once one is open, adjacent ones open instantly with no animation |
| Dropdown feels sluggish | `--ease-out` under 250ms, never `ease-in` |
| Numbers jitter when they change | `font-variant-numeric: tabular-nums` |
| Old timestamps read "340 days ago" | Absolute date after ~7 days (`Intl.RelativeTimeFormat` / `DateTimeFormat`) |
| "1 members" | `Intl.PluralRules` |
| Avatar squished into an oval | `flex-shrink: 0` |
| Gradient fade shows a hard edge | Eased gradient: extra color stops along an ease curve |
| Crossfade shows two objects | `filter: blur(2px)` during the transition |
| Hard 1px border under a sticky header | Fade mask / subtle blur where content meets the floating chrome |
| Raised surfaces look flat and heavy | Semi-transparent layered shadow instead of a solid border |

## Display typography (where premium is won or lost)

- **Tracking is size-specific.** Large display text wants negative tracking (`-0.02em` to `-0.04em` as size grows); small text slightly positive; body near `0`. One global `letter-spacing` is wrong somewhere.
- **Leading tracks size inversely.** Display `line-height` 0.95–1.1; body 1.45–1.6; increase for scripts with tall diacritics.
- **Body measure** ~ `max-width: 65ch`.
- **Hierarchy = weight + size + leading as a set**, not size alone.
- `font-optical-sizing: auto` for variable fonts; `text-wrap: balance` on headlines, `text-wrap: pretty` on paragraphs.
- Brand typography for marketing sites comes from `premium-design-orchestrator/typography-library.md`; for dense product UI a well-tuned system font is a legitimate choice, not a failure.

## Materials and depth

- Translucent chrome (`backdrop-filter: blur() saturate()` + semi-transparent background) only for floating layers with content scrolling underneath; never stack a light translucent surface on another.
- Bigger surfaces read thicker: stronger blur + deeper shadow than small chips.
- Dim to focus (modal + scrim); separate without a scrim to keep flow (side panel).
- Over translucent surfaces, raise text contrast and weight slightly.
- Respect `prefers-reduced-transparency` (go solid) and `prefers-contrast: more`.
- Glassmorphism as decoration is still a cliché (see `frontend-design`); this is about functional layering.

## Gestures (drag, swipe, sheets)

While the finger is down, the UI **is** the finger; on release, physics takes over.

- 1:1 tracking with Pointer Events + `setPointerCapture`; respect the grab offset (never snap the element's center to the pointer).
- Keep a short position/time history; dismiss on velocity (`|distance| / ms > ~0.11`), not only on distance.
- Hand the release velocity to a spring; animate to where the gesture is going (momentum projection), snap to the nearest point.
- Rubber-band past boundaries (rising resistance) instead of hard stops.
- Ignore extra touch points after the drag starts; interruptible at any instant (start from the live on-screen value).
- `touch-action: pan-y` (or `pan-x`) on gesture surfaces so the other axis still scrolls.

## Mobile web baseline (ship before the first component)

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
```

```css
html { -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; }
input, textarea, select { font-size: 16px; }          /* no zoom-on-focus */
button, a, [role="button"] { touch-action: manipulation; }
button, [role="button"] { user-select: none; }
@media (hover: hover) and (pointer: fine) { /* every :hover rule lives here */ }
```

| Never | Instead |
| --- | --- |
| `user-scalable=no` / `maximum-scale=1` | 16px inputs (fix the cause) |
| `100vh` app shell / bottom-pinned UI | `100dvh`; marketing hero uses `100svh` (no jump on scroll) |
| Content cut by the notch | `viewport-fit=cover` + `env(safe-area-inset-*)` |
| `touchmove` + `preventDefault()` to stop overscroll | `overscroll-behavior` |
| One `theme-color` for both schemes | One per `prefers-color-scheme` |
| UA sniffing for touch | `(hover)` / `(pointer)` media queries |
| "Fixed" from device emulation | Test on real hardware |

## Libraries (behavior, not looks)

Hand-rolled toasts, dialogs and dropdowns are where focus traps and dismissal bugs live. Recommend accessible, unstyled primitives and style them to the brand; the frontend agent still confirms the UI approach with the user before installing anything.

| Task | Proven pick |
| --- | --- |
| Unstyled accessible primitives (dialog, popover, menu, select) | Base UI or Radix Primitives |
| Toasts | Sonner |
| Drawers / bottom sheets | Vaul |
| Command menu (⌘K) | cmdk |
| OTP input | input-otp |
| Animating numbers | NumberFlow |
| General motion (springs, layout, exits) | Motion (`motion/react`) |
| Drag and drop | dnd kit |
| Long lists | Virtuoso |
| Variant styling for Tailwind | cva + clsx |
| Theme switch without flash | next-themes |

Check `package.json` first: if the project already uses a competitor, keep it and flag the alternative instead of churning dependencies. A simple hover or fade never needs a library.

## Design foundations (name these when justifying a decision)

Purpose (decide what not to build) · Agency (undo over confirm dialogs) · Familiarity (break a pattern only when you can show it's better) · Simplicity is not minimalism (hierarchy makes the important thing obvious) · Craft (every spacing and timing is a value you can defend) · Delight is the result of the others, not confetti on top. Wayfinding: every screen answers where am I, where can I go, how do I get out.
