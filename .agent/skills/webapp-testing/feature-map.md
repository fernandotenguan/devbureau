# Feature Map

A list of what the product does, from the user's side, and how to check each
item. It answers one question after every change: **what else has to be tried?**

Lives at `FEATURE_MAP.md` in the project root, committed. It is not the README's
`## Features`: the README tells people what exists, the map tells an agent where
it lives and how to prove it still works.

## Format

```markdown
# Feature Map

How to start the app: `<command>` → <url or window>
Test data / login: <where the seed or test account is documented, never the secret>

| Feature (user's words) | Where the user finds it | Code | How to check | Expected |
|---|---|---|---|---|
| Apply a coupon at checkout | Cart → "Cupom" | `src/cart/`, `api/coupons.ts` | `npm test -- coupon`; then add an item and apply `TEST10` | Total drops 10%; an invalid code shows a message |
```

## Rules

1. **Build it from evidence.** Routes, menus and commands that exist in the code,
   confirmed by opening the app. Nothing planned, nothing assumed.
2. **One row per thing a user would name.** "Apply a coupon" is a row,
   "CouponService" is not. Above ~40 rows, split by area.
3. **"Expected" is observable:** a value, a message, a screen. "Works" is not.
   Include the failure case a user will hit.
4. **Update it in the same change** that adds, moves or removes a feature. A row
   that no longer matches is a finding: fix the row or the product.

## Using it after a change

1. List the changed files: `git diff --name-only`.
2. Pick every row whose **Code** column contains one of them or something that
   imports them (`python .agent/scripts/blast_radius.py <file>`).
3. Run each picked row as written, through the interface where there is one.
4. Report per row: **PASS**, **FAIL** (what happened instead) or **BLOCKED** (what
   stopped you). A row you skipped is reported as skipped, never as passed.
   Attach a screenshot for rows with a screen.
