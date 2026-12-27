---
name: epic-coordination
description: Share the state of a large task between sessions or people through a GitHub issue, so nobody repeats work already taken. Use when several sessions work on the same repository without a shared disk. Triggers - "coordinate across sessions", "claim this issue", "coordenar entre sessões", "reivindicar essa issue".
---

# Epic coordination

One GitHub issue holds the state in a hidden block of its body, and each change leaves a comment. Needs Python 3.9+ and `gh` signed in. In a public repository everyone can read these comments.

```bash
python .agents/skills/epic-coordination/scripts/github_coordination.py <command> [issue] --repo owner/name
```

| Command | What it does |
|---|---|
| `claim 42 --actor <name>` | Takes the issue; refuses if someone else has it |
| `decompose 42` | Turns the issue's checklist into the task list |
| `validate 42` | Shows whether everything needed to finish is there |
| `publish 42` | Writes the current state back to the issue |
| `review 42 --review approved` | Records the verdict: `requested`, `approved` or `changes-requested` |
| `unblock` | Releases blocked issues whose dependencies closed |
| `sync` | Saves a read-only copy of every epic on this machine |

Claim before starting, publish at each point where someone else could continue, and never overwrite another person's claim without asking.
