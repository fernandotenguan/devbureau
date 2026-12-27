---
name: review-work
description: Independent review of a change before calling it done - does it do what was asked, and can it hurt anyone. Use for large changes and anything touching money, login, personal data, saved data or deployment. Triggers - "review", "is this good", "revisa", "tá bom assim?", "avalia o código".
---

# Review the work

Whoever wrote the change believes in it. The review must come from someone who does not.

- **With subagents:** give the `reviewer` agent the original request, the diff and nothing else. Do not explain your reasoning to it. Add `security-auditor` when login, payments, personal data or uploads are involved, and `user-tester` when there is a screen.
- **Without them:** finish and save the work, then read `.agents/agents/reviewer.md` and review the diff as if a stranger had sent it.

## Two separate questions

1. **Is it what was asked?** Go through the request item by item. Something missing is a finding; so is something nobody asked for.
2. **Is it right?** Try to break it: old data, empty and huge input, the action done twice, failure halfway, someone without permission. For each suspicion, build the concrete case that fails, or drop it.

## Then

Fix what can lose data, leak, charge wrongly, break something that worked, or miss the request. Leave matters of taste alone. Add a check for each fixed defect and review the fix, not only the original change.

Tell the person what was found and fixed in terms of consequences, and what risk remains.
