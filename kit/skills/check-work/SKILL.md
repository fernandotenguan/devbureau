---
name: check-work
description: Verify that something really works by using it as a person would, not only by running tests. Use after building or fixing, before saying it is done, when the person doubts it or cannot judge the result, or when a result looks too good. Triggers - "does it work", "test it", "check it", "testa", "confere", "funciona mesmo?", "verifica", "não confio", "como sei que está certo?", "bom demais".
---

# Check the work

Tests prove that the code does what its author expected. This proves that the person can use it. Both are needed.

## Use it for real

Pick the closest thing to the person's hands that you can reach, and say which one you used:

1. **Screen:** open it in a browser tool. Click, type, submit, reload the page, go back. Look at the screenshot, the console and the network errors. Try a phone width too.
2. **No browser tool:** start the program and call the same addresses the screen calls; use the browser automation already in the project, if any.
3. **Command, automation or library:** run it with realistic input and open the file or record it produced.

Use invented data. Never run a check against real customers or live payments.

## What to try

1. The main path, from an empty start to the result saved and still there after reopening.
2. One wrong input and one interruption. The message must tell a normal person what to do.
3. Data that existed before the change.
4. The features next to it, from the list in `PROJECT.md`.

When a check fails, fix the cause and start again from step 1, since the fix may have broken what already passed.

## When the result looks too good

Much faster, cheaper or better than a known solution usually means a different problem was solved. Try to disprove it: same input and same rules on both sides; what the reference weighs that yours ignores; every measure side by side, not only the one that improved; several runs; data never used while building. Meeting the rules is not the same as being good.

## Proof the person can see

When they cannot judge by looking (calculations, optimization, money, bulk data), or ask how to trust it, build one command that writes one page in their language, green or red:

- each promise in their words, with a few real examples they can recognize;
- a judge that did not come from your code: the system they already trust, a hand-computed sample, a second method. Name it and the date;
- **a sabotage:** break a copy of the result on purpose and show the check turning red. A check never seen failing proves little;
- against a reference, all measures together, and "better" only if none got worse;
- what is not checked.

## Say what happened

Separate three things: what you saw working, what failed, and what you could not verify and why. Ask the person to try only what needs their eyes, their phone or their account, with the exact steps.

A failure found here that the tests missed becomes a test.
