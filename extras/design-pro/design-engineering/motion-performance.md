# Motion Performance — Every Frame On Time

> Adapted from emilkowalski/skills `animation-performance` (MIT). The question here is never "does it look right?" but "does each frame finish in time?". Good motion at 30fps is bad motion.

## Hard rules

1. **`transform` and `opacity` by default.** Anything else needs a reason.
2. **Name the cause before changing code.** "Added `will-change`, seems smoother" is not a diagnosis.
3. **Never conclude "it's fine" from a fast laptop.** The bar is a mid-range phone; at 120Hz the budget is 8ms, not 16.7ms. Say what you verified from code and what needs a device recording.
4. **Never `transition: all`.**
5. **Correctness beats best-effort optimization.** Which property you animate is in your control; whether the browser accelerates it is not.

## Symptom table

| Problem | Fix |
| --- | --- |
| Stutters | Animate `transform`/`opacity`, not `width`/`height`/`top`/`margin` |
| Shadow animation choppy | Animate `filter: drop-shadow()` or crossfade a pre-rendered shadow layer's `opacity` |
| Jank only during navigation/loading | Move it to CSS or WAAPI (off the main thread) |
| Motion `x`/`y` drops frames | `motion` ≥ 14.2, or animate the full `transform` string |
| Hand-rolled animation janks in React | Write to `ref.current.style` / a motion value, not state |
| Drag gets laggier as content grows | Stop animating an inherited CSS variable; set `transform` directly |
| Blur transition lags (Safari) | Keep animated `blur()` under 20px (2–5px is enough) |
| Element shifts 1px at start/end | `will-change: transform` on that element, only once you see it |
| Scroll feels heavy with smooth-scroll + many ScrollTriggers | Fewer triggers, `scrub` only where storytelling needs it, disable on touch/reduced motion |

## Cost tiers

| Tier | Properties | Cost |
| --- | --- | --- |
| Composite only | `transform`, `opacity` | Cheapest |
| Paint + composite | `box-shadow`, `border-radius`, `color`, `background` | Redraw every frame |
| Layout + paint + composite | `width`, `height`, `padding`, `margin`, `top`, `left`, `border-width` | Most expensive; moves neighbors too |

Swap down: size → `scale()` · position → `translate()` · `display`/`visibility` → `opacity`, then `visibility: hidden` at the end.

## Where it runs

JS + `requestAnimationFrame` (GSAP, Motion layout animations, `onUpdate`, drag/inertia, `useTransform`) always runs on the main thread. CSS transitions/keyframes and WAAPI (incl. Motion's `animate()` for opacity/transform/clip-path/filter) can run off it. Watch motion that plays while the page is busy (route changes, hydration, data fetching): a tab indicator using a shared layout animation dropped frames on Vercel's dashboard during page loads; moving it to CSS fixed it.

**Working split:** CSS for simple motion and anything that plays while the page is busy; Motion for springs, exits, layout and gestures; GSAP for scroll-linked timelines. JS animation is fine, as long as you know when the main thread is busy.

## Premium-stack specifics

- **WebGL/Three.js**: cap `devicePixelRatio` at 2, pause the loop when off-screen (`IntersectionObserver`) or the tab is hidden, lazy-load models, static fallback on low-end/touch and reduced motion.
- **Video heroes**: poster image first (LCP), `preload="none"`, muted/playsinline, no autoplay on reduced motion.
- **Fonts**: `font-display: swap` + size-adjusted fallback to avoid layout shift on the hero headline; subset display fonts.
- **Images**: explicit `width`/`height` or `aspect-ratio`; never let the hero image shift the headline.
- Core Web Vitals targets the review checks: LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms.

## Diagnosis order

1. Which properties animate? (layout first, then shadow/radius)
2. Does the jank coincide with the page being busy?
3. React re-rendering per frame?
4. Worse as content grows? (inherited CSS variable, too many nodes)
5. Animated CSS variable, or Motion shorthands on < 14.2?
6. Animated blur > 20px?
7. Still shifting? Now `will-change` on the animating element only (never `*` or large containers).

Confirm with the DevTools Performance panel and a real phone over remote debugging (CPU throttling models a slow CPU, not a weak GPU).

## Report format

```
**[Element]** `file.tsx:42`
Cause: [one of the causes above]
Before: `transition: all 200ms` (animates padding → layout)
After:  `transition: transform 200ms var(--ease-out)` with `scale(0.97)`
Verified: from code / needs a device recording
```
