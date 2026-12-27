#!/usr/bin/env python3
"""
_shell.py - shared shell helpers for DevBureau's Claude Code hooks.
Not a hook itself (leading underscore, not registered in .claude/settings.json).

Claude Code exposes two shell tools: Bash and, on Windows, PowerShell. A guard
that names only one of them is off for every command run through the other.
"""

import re

SHELL_TOOLS = ("Bash", "PowerShell")

HEREDOC_BODY = re.compile(r"<<[-~]?\s*['\"]?(\w+)['\"]?.*?\n\1\b", re.DOTALL)
HERE_STRING = re.compile(r"@(['\"])[ \t]*\r?\n.*?\n\1@", re.DOTALL)
SINGLE_QUOTED = re.compile(r"'[^']*'")
DOUBLE_QUOTED = re.compile(r'"[^"]*"')


def strip_heredocs(command: str) -> str:
    """Drop text passed as data: bash heredocs and PowerShell here-strings."""
    return HERE_STRING.sub("", HEREDOC_BODY.sub("", command))


def strip_quoted_regions(command: str) -> str:
    """Drop heredocs and quoted-string contents, so text that merely mentions a
    command isn't mistaken for running it. Best-effort, not a shell parser."""
    command = strip_heredocs(command)
    command = SINGLE_QUOTED.sub("''", command)
    return DOUBLE_QUOTED.sub('""', command)
