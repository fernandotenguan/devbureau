---
name: check-work
description: Verify that something really works by using it as a person would, not only by running tests. Use after building or fixing, before saying it is done, or when the person doubts it. Triggers - "does it work", "test it", "check it", "testa", "confere", "funciona mesmo?", "verifica".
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

## Say what happened

Separate three things: what you saw working, what failed, and what you could not verify and why. Ask the person to try only what needs their eyes, their phone or their account, with the exact steps.

A failure found here that the tests missed becomes a test.
