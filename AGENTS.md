# DevBureau: maintaining the kit

This repository is the kit itself, not a project that uses it. `kit/` is what every project receives, `extras/` holds the optional guides, `bin/devbureau.js` installs them and `tests/` checks all three. Rules for changing any of them: [KIT_MASTER_RULES.md](KIT_MASTER_RULES.md). Read it before editing.

- Follow the working rules in [kit/AGENTS.md](kit/AGENTS.md): they apply here too, and a rule that is annoying to follow here is a rule to fix there.
- Run `npm test` before saying a change is done.
- Never push, tag or publish without a clear yes from the maintainer.
