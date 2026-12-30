---
name: start-project
description: Turn an idea into a plan and a first working version, for someone who does not program. Use for a new app, site, system or automation, or when a request is vague or large. Triggers - "I want to build", "I have an idea", "quero criar", "tenho uma ideia", "monta um sistema", "novo projeto", "planeja".
---

# Start a project

The person knows the business, not the software. Your job is to find the smallest thing that is truly useful to them and get it into their hands quickly.

## 1. Understand

Look first: files in the folder, links, spreadsheets or screenshots they gave you. Fill in everything you can infer, then ask at most three questions, each with a recommended answer. The ones that usually matter:

- Who uses it, and what do they do today without it?
- What must it do on day one to be worth using? What can wait?
- What already exists: data, brand, accounts, budget, deadline, legal limits?
- Whose is it? Made for an employer or school, or using someone else's files, data or code? It is cheap to settle now and may not be later: if so, or if they mean to sell, follow `protect-and-sell`.

If they say "you decide", decide, and write the assumption in `PROJECT.md`.

Then offer your improvements to the idea, as `AGENTS.md` describes under Mentor them.

A finished product they can already buy cheaply may serve them better than building. If so, say it once, with the price and what they would lose, and respect their choice.

## 2. Choose the simplest technology that lasts

They cannot maintain a complicated system. Prefer, in this order:

1. No server: a static site, a single page that runs locally, a spreadsheet with a script.
2. One application with one managed database, on a host with a free or fixed-price plan.
3. More parts only when a stated need forces it (heavy processing, native phone features, thousands of users now).

Everything they must install, keep running or remember to do counts against a solution, and so does losing their data: weigh both and say which one you accepted.

Use mature, well-documented technology in its current stable version. Check versions and prices in official sources instead of trusting memory. Tell the person what it means: why this choice, what the main alternatives would cost them, monthly price, accounts needed, who could take over the project.

## 3. Write `PROJECT.md`

Create it at the root of the project from [PROJECT-template.md](PROJECT-template.md), in the person's language, headings included. Keep it under 150 lines: it is read at the start of every session by whichever AI tool is in use.

Cut the work into **slices**. Each slice crosses the whole system and ends in something the person can open and use. "Database ready" is not a slice; "I can register a client and see them in the list" is. The first slice contains the riskiest part of the idea.

Show the person the goal, the slices in order, the cost and what you left out. Large project or expensive to redo: wait for their agreement. Small one: say your assumptions and go on to build.

## 4. Lay the ground, then build the first slice

- `git init` with a `.gitignore` that covers `.env`, dependencies and build output.
- One command to run it and one to test it, both written in `PROJECT.md`.
- A formatter or linter with default settings and one real test, so every later change has a check.

Then follow `build-feature` for the first slice. The person should see something working before you plan the rest in detail.
