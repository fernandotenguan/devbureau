# Stress Test — Break It With Real-World Data

> Adapted from emilkowalski/skills `break-ui` (MIT). Demo data is chosen, usually unconsciously, to make the design look good: names that fit, counts without separators, every optional field filled. This pass undoes that choice before anything is called done.

## Hard rules

1. **Plausible or schema-backed, never random.** `"aaaaaaaa…"` proves nothing. Use realistic values or the real limit from the validation schema / DB column / API type. No limit found is a finding.
2. **Change the data, not the component.** Worst case enters where demo data does (fixture, mock, props, API stub).
3. **One dataset, many failures**, spread across the first rows (that's what's on screen).
4. **Dev-only toggle.** `Demo / Worst case / Empty / One / 1,000 rows`, fixed bottom-center, plain chrome, instant switch, persisted in the URL (`?data=worst`). Never shipped to production.
5. **Report before fixing.** Some breaks are design decisions (truncate or wrap?). Fix only what the user approves; keep the worst-case fixture as a regression test.
6. Use `example.com` / `.test` domains and fictional names: never real customer data (DevBureau's context hygiene rule).

## Worst-case values that ship to production

| Kind | Values |
| --- | --- |
| Names | `Aleksandra Wiśniewska-Kowalczyk` · `Christopher Alexander Montgomery III` (initials "CI") · `Jo` · `J` · `Đặng Thị Ngọc Hân` (clipped diacritics) · `王秀英` (no spaces) · `نور الهدى عبد الرحمن` (RTL) · `María José de la Cruz y Fernández` · `🦊 Fox` (`.charAt(0)` = half an emoji) · `  Sam   Lee ` · missing name |
| Unbreakable strings | `bartholomew.fitzgerald@northwind-industries-holdings.example.com` · `first.last+billing@example.com` · long URLs with query strings · UUIDs · `Q3 Board Deck — FINAL (revised) v12 [approved].pdf` |
| Copy from data | Long job titles · long status badges · `Benachrichtigungseinstellungen` · PT/FR/DE run ~30% longer than EN · 12 tags on one item · empty title · `<script>`/`&amp;`/`**bold**` must render literally · 2,000-char description |
| Numbers | `0` · `1` · `1284` (separator) · `1000000` (compact) · negative money · `0.1 + 0.2` · `142%` · `null`/`NaN` · locale formats (`1.284,50` in pt-BR) · live changes (`99 → 100`) |
| Collections | 0 · 1 · exactly page size and +1 · 1,000+ unpaginated · one item 10× bigger · identical names |
| Time | now ("just now", not "0 seconds ago") · 12 days ago (switch to absolute) · future dates · `1970-01-01` · timezone day-flip |
| Media | 404 avatar · no avatar · 4000×200 and 200×4000 images · dark logo on dark mode · slow image (layout shift) |
| States | loading · API error (no raw `TypeError`) · partial data · every enum status at once · no permission |
| Environment | real container width, 320px, widest layout · 200% zoom · dark mode · RTL (`dir="rtl"`) if supported |

## Failure signatures

| You see | Cause | Fix |
| --- | --- | --- |
| Avatar/icon squished | Flex child shrinking | `flex-shrink: 0` |
| Text overflows its box | `min-width: auto` on flex/grid child | `min-width: 0` / `minmax(0, 1fr)` |
| Email/URL runs past the edge | No break opportunity | `overflow-wrap: anywhere` |
| Trailing action pushed off-screen | Middle took all the space | `min-width: 0` middle, `flex-shrink: 0` action |
| Badge wraps to two lines | Badge allowed to shrink | `white-space: nowrap; flex-shrink: 0` |
| Avatar adrift next to a 3-line name | `align-items: center` | `align-items: flex-start` once text wraps |
| Wrong initials | `.split(' ')[0][0]` | Grapheme-aware (`Intl.Segmenter`), skip suffixes, fallback icon |
| Orphaned `—` for a missing field | Placeholder always rendered | Omit the line or reserve height on purpose |
| "1 members" / raw `1284` / `NaN` | Hardcoded plural / raw number | `Intl.PluralRules`, `Intl.NumberFormat`, null guards |
| Numbers jitter | Proportional figures | `tabular-nums` |
| Translated label overflows | Fixed-width button | Width from content + `min-width` |
| Diacritics clipped | Tight `line-height` + `overflow: hidden` | Looser leading, no clipping on text |
| Ellipsis with no way to read it | Truncation only | `title`/tooltip + full value elsewhere |
| 1,000 rows stutter | Everything rendered | Virtualize or paginate |

**Truncate, wrap or clamp, per field:** wrap identifying names/titles (2 lines OK) · end-truncate secondary metadata (with a way to see it all) · middle-truncate file names, paths, hashes, shared-domain emails · clamp card previews (`line-clamp-2`) · never truncate numbers, money, dates, or anything compared.

## Landing-page specific

Headline in the client's real copy at 320px (does the display size still fit?) · CTA labels in PT-BR (longer) · testimonials of 1 line and 6 lines in the same row · logo wall with 3 logos and with 17 · pricing with a 6-digit price · hero with no image loaded yet (no layout shift).

## Report

| # | Field / area | Worst value | What broke | Cause | Proposed fix | Verified visually / inferred |
| --- | --- | --- | --- | --- | --- | --- |

Then stop. Close with "Say `fix all` or `fix 1, 3`". After fixing, flip through every toggle state again, including Demo, to confirm nothing regressed.
