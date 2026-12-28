---
name: build-feature
description: Build a feature or change end to end so that it works for real use and does not break what exists. Use for work that touches several files, saved data or more than one screen. Triggers - "build", "implement", "add", "implemente", "adicione", "faz a próxima parte", "continua o projeto".
---

# Build a feature

## Before the code

1. Write the **result** in one or two sentences: what the person will do and what will happen. If you cannot, ask.
2. List the cases most often forgotten, and decide each one now:
   - data saved before this change, in files or in the database;
   - empty, one item, very many, very long text, accents;
   - the action repeated, cancelled or failing halfway;
   - the screen left open until the next day, or open in two windows at once;
   - who must not be able to do it;
   - every other place that shows or uses the same information: other screens, reports, exports, filters, documentation.
3. Look for an existing feature shaped like this one and copy its structure.

For work of several hours, put the slices in `PROJECT.md` and finish one before starting the next.

## The code

- Start with a test that fails because the feature does not exist, whenever the behavior can be tested.
- Build the thinnest version that goes through every layer, make it work, then complete it.
- Changes to saved data go forward safely: add before you remove, convert old records, and keep a way back.
- Commit on a working branch at each point where everything works, with a message that says why.

## Done

- [ ] Each forgotten case above was exercised, not just considered.
- [ ] The project's tests, linter and build pass, run now.
- [ ] You used the feature as the person would (`check-work`).
- [ ] Large or risky change: reviewed by someone who did not write it (`review-work`).
- [ ] README and the feature list in `PROJECT.md` describe it.
- [ ] No temporary files, debug output or dead code left behind.

Tell the person what they can do now, where to look, what you decided for them, and what could not be verified.
