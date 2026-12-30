# DevBureau

**English** · [Português](README_pt-BR.md)

> You say what you want, the AI builds it, and DevBureau makes sure the result can be trusted.
> Made for people who don't program. Works in Claude Code, Codex, Antigravity, Cursor, GitHub Copilot, Windsurf, Cline, Roo Code, Zed and OpenCode.

📚 **First time here? Start with the [User Guide](USER_GUIDE.md).**

## Install

You need [Node.js](https://nodejs.org) 18 or newer and, preferably, [Git](https://git-scm.com). In the project folder, empty or not:

```bash
npx devbureau init
```

Open the folder in your AI tool and write what you want, in your own words:

```text
I want a system for my clinic's appointments
the sales report is showing the wrong total
make this site look like a professional studio built it
put it online
```

There are no commands to memorize.

## What it adds to your AI

Current models already program well. When the person asking doesn't program, what is usually missing is everything around the code:

| Common without the kit | What the kit asks for |
|---|---|
| Technical questions you can't answer | Business questions only, three at most, each with a recommendation |
| Doing only what was asked | Suggesting improvements, warning about what will cause trouble and explaining the decisions that are costly to undo, in everyday words |
| A report full of technical terms | What is ready, something to look at, how to try it, what was not checked and the next step |
| Trusting it because the AI said so | Doubting a result that looks too good and showing proof you can read |
| "Done!" without testing | Using what was built the way you would, and saying what was seen and what could not be checked |
| Starting over in every conversation or tool | A `PROJECT.md` with goal, decisions, features and next step, read by any AI |
| Irreversible actions on impulse | One sentence on what could go wrong, then waiting for your yes |
| The builder approving its own work | A separate reviewer that cannot edit, for large or delicate changes |

## How it fits together

```mermaid
flowchart TD
    you["You say what you want"] --> ai["Your AI tool"]
    ai --> rules["AGENTS.md<br/>working rules"]
    rules --> memory["PROJECT.md<br/>what the project remembers"]
    rules --> guides["11 guides, opened when needed"]
    rules --> reviewers["4 independent reviewers"]
    ai -.-> guards["Automatic guards"]
    guides --> g1["Understand and start:<br/>start-project, understand-project"]
    guides --> g2["Build and deliver:<br/>build-feature, design, fix-bug, go-live,<br/>protect-and-sell"]
    guides --> g3["Check and keep:<br/>check-work, review-work,<br/>security-check, save-routine"]
    reviewers --> r["Request and code, security,<br/>real use, design"]
    rules -.-> extras["Optional guides<br/>only if you add them"]
```

## What gets installed

- **`AGENTS.md`**: the working rules, in under 100 lines. Nearly every tool reads this format; tools with a file of their own get a pointer to it.
- **Eleven guides**, opened only when the situation calls for them: starting a project, understanding an existing one, building, checking, reviewing, fixing, design, security, going live, selling with the rights in order, and turning a routine into something reusable.
- **Four independent reviewers**: request and code, security, real use, and design.
- **Automatic guards**, which don't depend on the AI remembering a rule.

### Guards by tool

| | Claude Code | Codex | Antigravity | Others |
|---|---|---|---|---|
| Password or key written in the code | blocks | blocks | blocks | stopped at the Git commit |
| Deleting, disabling or emptying a test | blocks | blocks | blocks | written rule |
| Skipping the project's checks | blocks | blocks | blocks | written rule |
| Erasing a database, history or whole folders | asks first | written rule | asks first | written rule |
| Finishing without checking changed code | calls it back | calls it back | calls it back | written rule |

The guards recognize common cases. They don't replace backups or your attention when you approve something. In Codex, approve them once with `/hooks`.

## Optional guides

The kit works on its own. For specific subjects (content and social media, games and apps, advanced design, SEO, teams with approval steps and more), install only what you use:

```bash
npx devbureau list
npx devbureau add content
npx devbureau remove content
```

Some optional guides use Python or the key of an outside service, and say so.

## Maintain

```bash
npx devbureau@latest update             # updates and keeps what you changed
npx devbureau@latest update --dry-run   # only shows what would change
npx devbureau doctor                    # checks that everything works
npx devbureau uninstall                 # removes the kit and leaves your work
```

**Coming from version 3?** The same `update` makes the move: it removes the old files you never touched and keeps those you created or changed. A very old install without a `.devbureau-manifest.json` file has nothing removed: the old `.agent/` folder stays next to the new kit, and you can delete it once you have saved anything of yours in it. Slash commands such as `/ade` and `/design` are gone; ask for the same thing in a sentence.

What changed in each version is in the [release notes](RELEASE_NOTES.md).

## Contribute

`npm test` runs every check. The rules for changing the kit are in [KIT_MASTER_RULES.md](KIT_MASTER_RULES.md) (Portuguese). [MIT](LICENSE) license; the design guide adapts ideas from [emilkowalski/skills](https://github.com/emilkowalski/skills), also MIT.

If the kit helped you, see [how to support it](DONATE.md).
