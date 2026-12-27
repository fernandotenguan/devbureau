---
name: go-live
description: Put a project online or publish a new version safely, with cost, backup and a way back. Triggers - "deploy", "publish", "put it online", "publicar", "colocar no ar", "subir", "hospedar", "domínio", "nova versão".
---

# Go live

Publishing always needs a clear yes from the person, given after they know the cost and the risk.

## Before

- [ ] Tests and build pass, and the main path was used in a copy of the real environment (`check-work`).
- [ ] `security-check` done if there is login, money or personal data.
- [ ] Secrets are set in the host's own settings, different from the development ones.
- [ ] Existing data has a backup, and you restored it once to be sure it works.
- [ ] Changes to the database were tried on a copy, and the previous version still works with them.
- [ ] You know the exact step that returns to the previous version.
- [ ] Spending limits or alerts are on wherever the host offers them.

## Ask

Say in a few lines: what goes online and who will see it, monthly cost today and what makes it grow, what could go wrong, how long it takes to go back. If they need to create an account, buy a domain or enter a card, give numbered steps; they do it, never you. Accounts belong to them, with their e-mail.

## Publish

Publish the smallest amount possible: a preview address first, then the real one. Avoid moments when nobody can react.

Then open the live address yourself and go through the main path, including one form, one e-mail and one phone width. Check the error log after a few minutes. If something essential fails, go back first and investigate later.

## After

Write in `PROJECT.md`: address, where it is hosted, how to publish again, how to go back, where the errors and the backups are. Tell the person how they will know if it stops, and what to do first when that happens.
