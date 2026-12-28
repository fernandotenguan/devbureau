---
name: save-routine
description: Turn a task that keeps repeating into a script or a reusable guide. Use on the third repetition or when asked. Triggers - "save this process", "do this every week", "make it reusable", "salva esse processo", "toda semana", "automatiza isso", "cria uma skill".
---

# Save a routine

Choose by the kind of work:

- **Same steps, same answer every time** (rename files, build a report from a spreadsheet): write a script. One command, clear messages, safe to run twice, with a test. Put it in the project's scripts folder and write the command in `PROJECT.md`.
- **Needs judgment every time** (reply to customers in the brand's tone, evaluate a supplier): write a skill.

Do it from a run that really worked, not from imagination, and not before the need has appeared more than once.

## Writing a skill

Create `.agents/skills/<name>/SKILL.md`:

```markdown
---
name: <same as the folder, lowercase-with-hyphens>
description: <what it does and when to use it, with words the person would really say>
---

<what a capable stranger would get wrong without this text>
```

Include only what an AI does not already know: this business's rules, formats, sources, exceptions and an example of a good result. Leave out general advice. Under 100 lines; long material goes in a separate file next to it, linked from the text.

Then run `node .devbureau/hook.js sync` to make it available in every AI tool, and test it in a new session with a request in the person's own words. If the result is no better with it than without it, delete it.
