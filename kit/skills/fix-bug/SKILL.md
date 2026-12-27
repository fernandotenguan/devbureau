---
name: fix-bug
description: Find the real cause of something broken, wrong or slow and fix it so it does not return. Triggers - "it is broken", "error", "stopped working", "slow", "não funciona", "deu erro", "parou", "tá lento", "tá errado", "bug".
---

# Fix a bug

The person describes a symptom in their own words. Translate it; do not ask them to diagnose.

1. **See it fail.** Reproduce it with the same data and steps. If you cannot, collect what is missing from logs, the record involved and what changed recently, before touching the code.
2. **Find the cause.** Follow the wrong value back to where it first becomes wrong. Compare with a case that works. Test one hypothesis at a time and undo experiments that did not help. For slowness, measure where the time goes; do not guess.
3. **Check the size of it.** Who else calls this code? Is wrong data already saved? The person must hear about damage already done, and repairing real data needs their permission.
4. **Write the check that fails,** then fix the cause at its source, not where it showed up.
5. **Confirm:** the original steps now work, the new check passes, and so does everything else.

If the third idea fails, stop fixing: the problem is probably not where you think. Reread from the beginning, question what you took for granted, and tell the person where things stand.

Report: what was wrong in everyday words, since when and what it affected, what changed, whether they need to do anything.
