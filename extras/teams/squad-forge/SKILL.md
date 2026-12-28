---
name: squad-forge
description: Create and run a reusable team for a business process with several steps and approvals - client sites, monthly content, proposals, reports. Triggers - "create a squad", "run the squad", "monte uma equipe", "crie um squad", "rode o squad".
---

# Squads

A squad is a written process: steps, who does each one, what it delivers and where the person approves. It lets a long job stop and continue in another session or another AI tool.

```text
squads/<name>/
  squad.md      the process
  state.json    where the current run is
  output/       documents it produced (code lives in its own project)
```

## Create

1. Ask, in business language and at most three questions at a time: the goal, who receives the result, what is delivered, what "done" means and where approval is not optional.
2. Write the steps from [references/squad-template.md](references/squad-template.md). For each: the role, the guides in `.agents/skills/` it follows, what it receives, what it delivers. Whoever does a step never reviews it. See [examples/web-agency.md](examples/web-agency.md) and [examples/content-production.md](examples/content-production.md).
3. Show it as a table and write the file after a yes.

Publishing, spending, deleting and sending are always approval points, whatever the person chose for the rest.

## Run

1. Read `squad.md`. If `state.json` is unfinished, continue from its step.
2. One step at a time. Load only that step's guides. Save the deliverable, then update `state.json`, then go on.
3. At an approval point: stop, say what was produced, what comes next and what it costs or risks, and wait. Record the answer.
4. A step is done with evidence seen now, not because someone said so. A blocked step is reported, never skipped.

`state.json`: `{"squad", "status": "running | awaiting-approval | blocked | done", "current_step", "steps": [{"id", "role", "status", "artifacts"}], "approvals": [{"after_step", "verdict", "notes"}]}`

New client, same process: move the previous run to `output/archive/<date>/` first.
