# What's New in DevBureau

**English** · [Português](RELEASE_NOTES_pt-BR.md)

What changes for you in each version, in plain language. `npx devbureau update` shows these notes since the version you had installed.

---

### [4.1.0] - 2026-12-30
Version 4.1.0: the agent guides you like a mentor.
- **The AI becomes a mentor:** it suggests improvements to your idea, warns before a request turns into a problem, explains the choices that are costly to undo and shows which step you are on.
- **Deliveries you can follow:** what is ready, something to look at, how to try it, what was not checked and the next step.
- **Proof you can read:** when looking is not enough to judge, the AI builds a green and red page and breaks a copy on purpose to show the error gets caught.
- **Selling with care:** a new guide organizes who owns the project, what came from others, registration, brand, patent and contract. It prepares the talk with a lawyer and does not replace it.

### [4.0.0] - 2026-12-28
Version 4.0.0: the kit was rebuilt to be small and the same in every tool.
- **Just talk:** no more slash commands or specialists to call by name. Say what you want and the right guide is used. Instead of `/ade`, for example, write "add an e-mail reminder".
- **Much lighter:** the rules read in every conversation went from about 44,000 to under 10,000 characters. Guides are opened only when needed.
- **The same rules in any AI:** Claude Code, Codex, Antigravity and the others share one source, each in the format it reads natively. You can switch tools mid-project.
- **A file that remembers the project:** `PROJECT.md` keeps the goal, decisions, what works and the next step, in plain language.
- **"Done" needs proof:** if the AI changes code and tries to finish without checking, it is called back once. Works in Claude Code, Codex and Antigravity.
- **The builder doesn't approve its own work:** large or delicate changes go through a separate reviewer that cannot edit.
- **Asks before the irreversible:** erasing a database, history or whole folders needs your confirmation in Claude Code and Antigravity.
- **No more Python:** only Node.js. Specialized content became optional: `npx devbureau list`.
- **Updating is safe:** `update` removes the old files you never touched and keeps everything you created or changed.

### [3.43.0] - 2026-11-26
- **New `/design` command for sites that don't look AI-made:** it creates a site or upgrades an existing one following a studio-style process. Before any code, it shows a visual direction built for your niche (concept, palette, fonts, real reference sites and the exact list of what will move) with one recommended option and two alternatives. At the end, it shows screenshots and a score on the four criteria Awwwards juries use. Only two stops for your approval.
- **Motion with purpose, not motion everywhere:** the kit no longer requires animations on every section or heavy effects on every site. Each animation has to justify itself (how often people see it and what it's for), and the budget goes to one or two moments visitors remember. Smooth scrolling, 3D and page transitions are used only when the concept calls for them, so sites also stay lighter and faster.
- **Direction by niche:** a law firm, a restaurant and a game studio now get different compositions, typography and motion personalities, plus a list of each niche's clichés to avoid.
- **Tested with real content:** before delivery, the design is checked against long names, translated labels, empty lists and huge numbers, which is what usually breaks a layout once real customers use it.
- **Ambition, not just restraint:** the first `/design` test came out clean but common. Every direction now needs an idea that organizes the whole page (not just palette and fonts), always includes one bold alternative, the agent studies three real award-winning sites before deciding and compares the result against them in two or three critique rounds. You pick between visual versions of the top of the page, not just descriptions.
- **Images generated with Gemini:** the kit's image generator now talks to Gemini directly (a Google AI Studio key in `.env` is enough), and `/design` uses imagery generated from the approved direction when the client has no photos. `.env` is now git-ignored, so the key never ends up in a commit.
- **Images through Flow or the Gemini app, no key needed:** if you have a Google AI Pro plan you can generate the photos by hand. The kit writes the instructions for each image to a file, you paste them into Flow and save the result under the given name, and the site shows a designed placeholder until the photo arrives.
- **`/design` works in any project:** the core rules every project loads now send site and landing-page requests to `/design`, and installing protects the project's `.env` so no key ends up in git.
- **Important fix: file emptied on edit:** in projects without a formatter installed, the automatic cleanup after each edit could leave a JavaScript file empty. It now uses only tools the project already has, never downloads anything mid-edit, and puts the original content back if something goes wrong.
- **The kit learns your taste:** design corrections you make become rules in the project's `DESIGN.md`, with the reason, so the next session doesn't repeat the mistake. Nothing is written without your approval.

### [3.42.0] - 2026-09-24
- **Safeguards on Mac and Linux:** the automatic checks now work on all three systems. On Mac they used to be off without any warning. Installing also works now on Windows with the default Python install.
- **Refreshed user guide:** updated installation, a section on what the kit guards on its own and another on updating or removing it. The guide now ships in the package and is linked at the top of the README.
- **Stricter code reviews:** every problem flagged comes with the concrete scenario in which it fails. Without a scenario it becomes a question, not an alarm.
- **The agent doesn't undo what isn't its own:** changes and files you (or another session) are working on are never reverted or deleted. After installing dependencies, it checks whether anything changed by accident.
- **Fewer security false alarms:** reviews skip proven-harmless cases but keep pressing on what matters to anyone selling SaaS, such as attempt limits on login and payments.
- **Sites that look less alike:** when you don't set a style, colors or layout, the design specialist draws from curated options instead of repeating the same choice. Text you provide goes in exactly as written.
- **Cleaner package:** the kit's internal maintenance files no longer ship with the install. If your previous version brought them into your project, this update removes them, as long as you haven't changed them.

### [3.41.0] - 2026-09-10
- **New automatic locks:** the kit blocks the agent if it tries to write a password or access key into a file, delete or disable a test to make it "pass", or edit the main version of a shared project directly.
- **Rules survive long conversations:** when the tool summarizes the history, the kit re-inserts the essential rules.
- **Dead ends get recorded:** an approach that failed is noted so it isn't tried again the following week.
- **Important fixes:** the automatic sync at the start of each session works again, and the security check now actually stops critical problems it used to only report.

### [3.40.1] - 2026-08-17
- **Each project has its own memory:** every new project starts with an empty memory. It used to inherit the kit's own internal notes.

### [3.40.0] - 2026-08-17
- **Memory search by topic:** the agent finds lessons and mistakes already recorded before repeating them.
- **Quality warnings:** code changed without a matching test, and docs pointing at files that no longer exist, are now flagged.
- **Risk measured, not guessed:** before a sensitive change, the kit measures how many parts of the project depend on that file.
- **Brazilian data protected:** the personal-data check recognizes CNPJ, RG and CEP, besides CPF and phone numbers.

### [3.39.0] - 2026-08-13
- **Plans that avoid rework:** tasks are split by complete, testable feature, never "the whole database first, then the whole screen".
- **Two views on risky changes:** one review checks whether the work matches the request, another, independent one checks code quality.
- **Look before updating:** `npx devbureau update --dry-run` shows what would change without touching anything.

### [3.38.0] - 2026-08-11
- **More direct answers:** simple questions and small fixes are handled right away, without a round of questions.
- **Leaner rules:** the set loaded into every conversation got smaller, which lowers cost without loosening the safety locks.

### [3.36.1] - 2026-08-09
- **Second opinion on risky plans:** an independent reviewer reads the plan before it runs.
- **Impact map:** the kit shows which files a change would affect.

### [3.36.0] - 2026-07-13
- **An approved plan runs without interruptions:** once you approve, the agent works without asking permission at every step, but still asks before publishing or deleting anything.
- **Design requires the specialist:** the agent doesn't touch the visuals without first reading the design specialist's rules.
- **Hover effects:** a new collection of effects for buttons, cards and links.
