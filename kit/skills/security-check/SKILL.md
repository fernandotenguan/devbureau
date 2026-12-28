---
name: security-check
description: Check that a system does not expose people's data, money or access, and explain risks in plain language. Use when building or changing login, payments, personal data, uploads, admin areas or integrations, and before going live. Triggers - "is it secure", "security", "privacy", "é seguro?", "segurança", "LGPD", "vazamento", "invasão".
---

# Security check

The person will not know that something is missing, so you must. Check the running system where possible, not only the code.

## Look for

- **Access:** as user A, request user B's records by changing the number in the address. Every read, change and deletion must be checked on the server, for each record, not by hiding buttons. With Supabase, Firebase or similar, the database rules are the only wall: read them and test them without logging in.
- **Login:** use the platform's own authentication. Never store or design password handling yourself. Limit attempts; expire sessions.
- **Secrets:** none in code, in Git history, in logs, or in anything sent to the browser. Variables with prefixes like `NEXT_PUBLIC_` or `VITE_` are public. A leaked key must be replaced, not only deleted.
- **Input:** validate on the server. Parameters in database queries, escaping on the page, limits of type and size for files, paths that cannot leave their folder.
- **Money:** amounts and prices come from the server. Confirm payment by the provider's signed notification, accept that it may arrive twice, and use test mode until the person approves the real one.
- **Dependencies:** run the ecosystem's audit command. Install only packages you confirmed exist and are maintained.
- **Artificial intelligence features:** text from users or documents may carry orders. The model must not be able to do anything the user could not, and spending needs a ceiling.

## Personal data (LGPD, GDPR)

Collect only what the feature uses. Know where it is kept, who sees it, for how long, and how a person asks for a copy or deletion. Health data, children, documents and biometrics need more care: tell the person to consult a lawyer, and do not present your opinion as legal advice.

## Report

For each finding: what a malicious or careless person could do, how likely it is, the fix. Fix what is clearly inside the task and ask about the rest. Order by damage, and never declare a system "100% secure": say what you tested and what you did not.
