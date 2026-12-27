#!/usr/bin/env python3
"""
require_evidence.py - Claude Code Stop hook.

DEVBUREAU.md's Zero-Break protocol forbids claiming completion without fresh
evidence. This holds the turn open once when code was edited and no check
(tests, build, lint, running the program, opening the page) succeeded after
the last edit.

It checks that a check ran, not that the check was the right one: choosing it
stays with the agent, judging it with the independent review.

Blocks at most once per stop (`stop_hook_active`), so an agent that cannot
verify explains why and finishes. Edits made through a shell command are not
seen. Escape hatch: DEVBUREAU_ALLOW_UNVERIFIED=1.

Registered in .claude/settings.json by sync_ide.py's generate_claude_config().
"""

import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from _shell import SHELL_TOOLS  # noqa: E402
from rule_adherence import (  # noqa: E402
    EDIT_TOOLS,
    content_blocks,
    is_human_turn,
    load_entries,
    runs_a_check,
)

if sys.platform == "win32":
    try:
        sys.stderr.reconfigure(encoding="utf-8")
    except AttributeError:
        pass

CODE_FILE = re.compile(
    r"\.(py|[cm]?[jt]sx?|vue|svelte|astro|html?|s?css|rs|go|java|kt|swift|dart"
    r"|cs|cpp|cc|c|h|hpp|php|rb|sql|sh|ps1)$",
    re.IGNORECASE,
)
BROWSER_TOOL = re.compile(r"^mcp__.*(playwright|chrome|browser|preview)", re.IGNORECASE)

NO_CHECK, FAILED_CHECK, VERIFIED = "no check", "failed check", "verified"


def current_turn(entries: list) -> list:
    starts = [i for i, entry in enumerate(entries) if is_human_turn(entry)]
    return entries[starts[-1] :] if starts else entries


def is_check(name: str, tool_input: dict) -> bool:
    if name in SHELL_TOOLS:
        return runs_a_check(str(tool_input.get("command", "")))
    return bool(BROWSER_TOOL.search(name))


def verdict(turn: list) -> str:
    """State of the evidence at the end of the turn."""
    state = VERIFIED
    pending_checks: set = set()
    for entry in turn:
        for block in content_blocks(entry):
            if block.get("type") == "tool_use":
                name, tool_input = block.get("name", ""), block.get("input", {})
                if name in EDIT_TOOLS and CODE_FILE.search(
                    str(tool_input.get("file_path", ""))
                ):
                    state = NO_CHECK
                    pending_checks.clear()
                elif is_check(name, tool_input):
                    pending_checks.add(block.get("id"))
            elif block.get("tool_use_id") in pending_checks:
                state = FAILED_CHECK if block.get("is_error") else VERIFIED
    return state


def main() -> None:
    if os.environ.get("DEVBUREAU_ALLOW_UNVERIFIED") == "1":
        return
    try:
        payload = json.loads(sys.stdin.read())
    except (json.JSONDecodeError, ValueError):
        return
    if payload.get("stop_hook_active") or payload.get("background_tasks"):
        return

    state = verdict(current_turn(load_entries(payload.get("transcript_path", ""))))
    if state == VERIFIED:
        return

    problem = (
        "code was edited and nothing was run to check it afterwards"
        if state == NO_CHECK
        else "the last check run after editing code failed"
    )
    print(
        f"Not done yet: {problem} (DEVBUREAU.md, Zero-Break protocol). Run the "
        "project's own check, or use the changed feature as a user would, and "
        "report what you saw. If it cannot be verified here, tell the user "
        "plainly what is unverified and why. Then give the complete final report "
        "again: this reply replaces the previous one where only the last is shown.",
        file=sys.stderr,
    )
    sys.exit(2)


if __name__ == "__main__":
    main()
