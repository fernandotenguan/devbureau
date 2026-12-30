# User Guide

**English** · [Português](GUIA_DO_USUARIO.md)

This guide is for people who have an idea or a problem and don't program.

## 1. Prepare the computer (once)

1. Install **Node.js** from [nodejs.org](https://nodejs.org), the version marked LTS.
2. Install **Git** from [git-scm.com](https://git-scm.com). It keeps the project's history and lets you go back.
3. Have an AI tool that works on folders in your computer: Claude Code, Codex, Antigravity, Cursor or another one listed in the [README](README.md).

## 2. Install it in the project

1. Create a folder for the project, or use the one you have.
2. Open the terminal in that folder. On Windows 11: right-click inside it, **Open in Terminal**.
3. Type `npx devbureau init` and confirm.
4. Open the same folder in your AI tool. In Codex, type `/hooks` and approve the project's guards.

The AI's first reply starts with **DevBureau: Active**. If it doesn't, see section 7.

## 3. What to say

Talk as you would to someone on your team. Give the problem and who it is for, and leave the technical part to them.

| You want to | Write something like |
|---|---|
| Create something new | "I want a system for my clinic's appointments. Today I use a spreadsheet." |
| Understand a stalled project | "How is this project? Where did we stop?" |
| Add something | "Customers should get a reminder the day before." |
| Fix something | "The March report total is wrong: it should be 4,300." |
| Improve the look | "This site is generic. I want it to look like an award-winning studio made it." |
| Be sure | "Check that this really works." |
| Know the risks | "Is this safe for patient data?" |
| Publish | "Put it online." |
| Trust the result | "How do I know this is right? Show me proof." |
| Learn along the way | "I want to learn, explain a bit more." |
| Sell it | "I want to sell this system. What must I settle first?" |
| Stop repeating yourself | "I ask for this every Monday. Save this process." |

An example of the result you expect, a photo of the spreadsheet or a site you like is worth more than a long description.

## 4. What to expect

- **Suggestions for your idea.** Up to three, each with its gain and cost. Nothing is built without your yes.
- **A warning before the problem** and an explanation of the choices that are hard to undo. The decision stays yours.
- **Few questions, all about the business.** Each comes with a suggestion. "You decide" is a valid answer.
- **Small deliveries that work.** You see something running early and can change course while it is cheap.
- **Deliveries you can follow:** what is ready, something to look at, how to try it, what was not checked and the next step.
- **A pause before anything irreversible.** Publishing, spending, deleting and sending messages wait for your yes. Take your time: this is when to ask "what if it goes wrong?".

## 5. The file that remembers everything

**`PROJECT.md`**, in the project folder, keeps the goal, the decisions, what already works and the next step in plain language. It is why you can close everything, come back in a month or switch tools and carry on. Read it whenever you like and ask for corrections.

## 6. What is protected

The kit watches some situations by itself: passwords ending up in the code, tests deleted to hide an error, skipped checks, and work declared finished without checking. How strong this is [depends on the tool](README.md#guards-by-tool).

Still up to you:

- **Backups.** Ask: "set up a backup and test that it can be restored".
- **Legal advice.** The kit organizes the steps and questions for selling or registering, but a lawyer decides.
- **Passwords and payments.** Type them yourself, on the service's site, never in the conversation.
- **Accounts in your name.** Hosting, domain and database should be created with your e-mail.

## 7. Common problems

**The AI didn't show "DevBureau: Active".** Check that it opened the right folder, start a new conversation and run `npx devbureau doctor`, which says what is missing.

**It keeps trying the same thing.** Write: "stop, explain what you tried and give me options".

**It uses words I don't understand.** Write: "explain it as if I were the business owner".

**A guard stopped something I really want to do.** Ask it to explain the risk. If you still want it, do it yourself in the terminal; the guards apply only to the AI (the one for passwords also applies to commits).

**I want to remove the kit.** `npx devbureau uninstall`. Your project stays as it is.

## 8. Update and extend

`npx devbureau@latest update` brings the new version and keeps what you changed. For specific subjects there are optional guides: see them with `npx devbureau list` and install with `npx devbureau add <name>`. If you don't know which one you need, you probably need none.

## 9. Frequently asked questions

**How much does it cost?** The kit is free. You pay for your AI tool and, if you publish, for hosting; the AI tells you the cost first.

**Does the kit make the AI smarter?** No. It makes the work more careful and easier to follow. On small tasks the difference is slight, and the checking takes a little more time and usage.

**Can I use more than one AI in the same project?** Yes. The rules and `PROJECT.md` are the same for all of them.

**Does it work for a project that already exists?** Yes. Install it in that folder and start with "how is this project?".
