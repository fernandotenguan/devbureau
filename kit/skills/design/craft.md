# Craft details

Motion and interaction notes adapted from [emilkowalski/skills](https://github.com/emilkowalski/skills) (MIT, see `LICENSE-emilkowalski-skills`).

## Motion

1. **Should it move?** Something seen dozens of times a day or triggered by keyboard: no, or almost imperceptible. Rare or first time: here is where delight belongs.
2. **Why?** Response to an action, where something came from, change of state, explanation, or the page's memorable moment. No name for the reason: remove it.
3. **How?** CSS transition first; a library only for gestures, exits or a story tied to scroll.

| Rule | Value |
|---|---|
| Properties | `transform`, `opacity`, `clip-path`. Never `transition: all`, width, height or position |
| Entering and leaving | `cubic-bezier(0.23, 1, 0.32, 1)`; never `ease-in` |
| Moving on screen | `cubic-bezier(0.77, 0, 0.175, 1)` |
| Duration | press 100-160 ms, menus 150-250 ms, dialogs 200-400 ms, opening of a site up to 800 ms, once |
| Entrance scale | from 0.95 with opacity, never from 0 |
| Origin | menus grow from their button; dialogs stay centered |
| Lists | uneven steps by importance, never the parent and its children together |
| Hover | only inside `@media (hover: hover) and (pointer: fine)` |
| `prefers-reduced-motion` | gentler: keep opacity and color, remove movement |

Never a reveal on every section, an endless pulse, or a change in native scroll speed on a content site.

## Type

- Large titles: tracking from -0.02em to -0.04em, line height 0.95 to 1.1. Body: tracking near 0, line height 1.45 to 1.6, lines up to 65 characters.
- `text-wrap: balance` on titles; `tabular-nums` where numbers change or align.
- Hierarchy comes from size, weight and space together. At most two families.

## Touch and phone

- Fields with text of at least 16 px, targets of at least 44 px, `100dvh` or `100svh` instead of `100vh`, safe areas on phones with a notch.
- Pressing gives an immediate response: `:active { transform: scale(0.97) }`.
- Dialogs, menus and pickers: native elements or a proven accessible library, not made by hand.

## Content that breaks layouts

Try: a 40-letter name, an e-mail with no place to break, accents such as `Đặng` and `Ação`, 0, 1 and 1,000 items, R$ 1.234.567,89, a missing photo, a slow image, an error message.

| Problem | Usual fix |
|---|---|
| Text leaks out of its box | `min-width: 0` on the flexible item, `overflow-wrap: anywhere` |
| Photo becomes an oval | `flex-shrink: 0`, `object-fit: cover` |
| Button pushed off the screen | the middle shrinks, the action does not |
| Page jumps while loading | reserve the size of images and fonts |

Never cut money, dates or anything people compare.
