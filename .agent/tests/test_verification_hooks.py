"""Behavioral tests for the verification-first hooks: shell guards that cover
PowerShell, the evidence gate on "done", and adherence telemetry recovery."""

import importlib.util
import json
import os
import subprocess
import sys
import time
from pathlib import Path

import pytest

SCRIPTS_DIR = Path(__file__).resolve().parents[1] / "scripts"


def load_script(name: str):
    spec = importlib.util.spec_from_file_location(name, SCRIPTS_DIR / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def run_hook(script: str, payload: dict, **env: str) -> int:
    result = subprocess.run(
        [sys.executable, str(SCRIPTS_DIR / "hooks" / script)],
        input=json.dumps(payload),
        capture_output=True,
        text=True,
        encoding="utf-8",
        env={**os.environ, **env},
        timeout=30,
    )
    return result.returncode


def shell_call(tool: str, command: str) -> dict:
    return {"tool_name": tool, "tool_input": {"command": command}}


class Transcript:
    """Builds a session transcript the way Claude Code writes it."""

    def __init__(self) -> None:
        self.lines: list = []

    def human(self, text: str = "do it", **extra: str) -> "Transcript":
        self.lines.append({"type": "user", "message": {"content": text}, **extra})
        return self

    def tool(self, name: str, tool_input: dict, failed: bool = False) -> "Transcript":
        call = f"t{len(self.lines)}"
        use = {"type": "tool_use", "id": call, "name": name, "input": tool_input}
        result = {"type": "tool_result", "tool_use_id": call, "is_error": failed}
        self.lines.append({"type": "assistant", "message": {"content": [use]}})
        self.lines.append({"type": "user", "message": {"content": [result]}})
        return self

    def edit(self, path: str = "src/app.py") -> "Transcript":
        return self.tool("Edit", {"file_path": path})

    def save(self, path: Path) -> str:
        text = "\n".join(json.dumps(line) for line in self.lines)
        path.write_text(text, encoding="utf-8")
        return str(path)


# ── shell guards ──────────────────────────────────────────────────────────────
class TestShellGuardsCoverPowerShell:
    """PowerShell is the primary shell on Windows; guards matching only Bash
    left every command run there unchecked."""

    @pytest.mark.parametrize("tool", ["Bash", "PowerShell"])
    def test_no_verify_is_blocked(self, tool: str) -> None:
        payload = shell_call(tool, "git commit --no-verify -m x")
        assert run_hook("block_no_verify.py", payload) == 2

    def test_here_string_mention_is_not_blocked(self) -> None:
        command = "git commit -m @'\nDon't allow --no-verify here\n'@"
        payload = shell_call("PowerShell", command)
        assert run_hook("block_no_verify.py", payload) == 0

    @pytest.mark.parametrize(
        "command",
        [
            "Remove-Item tests/test_login.py",
            'Remove-Item -Force -Path "tests\\test_login.py"',
            "ri tests\\test_login.py",
            "cd app; rm tests/test_login.py",
            "git rm tests/test_login.py",
        ],
    )
    def test_deleting_a_test_is_blocked(self, command: str) -> None:
        payload = shell_call("PowerShell", command)
        assert run_hook("protect_tests.py", payload) == 2

    @pytest.mark.parametrize(
        "command",
        [
            "Remove-Item build/output.txt",
            "cat > notes.txt <<'EOF'\nrm tests/test_login.py\nEOF",
        ],
    )
    def test_other_commands_are_allowed(self, command: str) -> None:
        assert run_hook("protect_tests.py", shell_call("Bash", command)) == 0


class TestShellMatcherMigration:
    @staticmethod
    def settings_with(command: str) -> dict:
        entry = {"type": "command", "command": command}
        return {"hooks": {"PreToolUse": [{"matcher": "Bash", "hooks": [entry]}]}}

    def test_kit_matchers_are_widened_once(self) -> None:
        sync_ide = load_script("sync_ide")
        path = "$CLAUDE_PROJECT_DIR/.agent/scripts/hooks/block_no_verify.py"
        settings = self.settings_with(f'{sync_ide.PYTHON} "{path}"')

        assert sync_ide._widen_shell_matchers(settings) == 1
        assert settings["hooks"]["PreToolUse"][0]["matcher"] == "Bash|PowerShell"
        assert sync_ide._widen_shell_matchers(settings) == 0

    def test_user_hooks_keep_their_matcher(self) -> None:
        settings = self.settings_with("my-own-hook.sh")
        assert load_script("sync_ide")._widen_shell_matchers(settings) == 0


# ── evidence gate ─────────────────────────────────────────────────────────────
class TestRequireEvidence:
    @staticmethod
    def stop(folder: Path, transcript: Transcript, **payload: object) -> int:
        data = {"transcript_path": transcript.save(folder / "s.jsonl"), **payload}
        return run_hook("require_evidence.py", data)

    def test_blocks_edit_without_check(self, tmp_path) -> None:
        assert self.stop(tmp_path, Transcript().human().edit()) == 2

    def test_asks_for_the_whole_report_again(self, tmp_path) -> None:
        transcript = Transcript().human().edit()
        data = {"transcript_path": transcript.save(tmp_path / "s.jsonl")}
        done = subprocess.run(
            [sys.executable, str(SCRIPTS_DIR / "hooks" / "require_evidence.py")],
            input=json.dumps(data), capture_output=True, text=True, encoding="utf-8",
        )
        assert done.returncode == 2
        assert "complete final report" in done.stderr

    def test_blocks_when_check_came_before_the_edit(self, tmp_path) -> None:
        transcript = Transcript().human().tool("Bash", {"command": "pytest -q"}).edit()
        assert self.stop(tmp_path, transcript) == 2

    def test_blocks_when_last_check_failed(self, tmp_path) -> None:
        check = {"command": "pytest"}
        transcript = Transcript().human().edit().tool("Bash", check, failed=True)
        assert self.stop(tmp_path, transcript) == 2

    @pytest.mark.parametrize(
        "tool,tool_input",
        [
            ("Bash", {"command": "cd api && pytest -q"}),
            ("PowerShell", {"command": "cargo test --release"}),
            ("Bash", {"command": "npx playwright test"}),
            ("Bash", {"command": 'cd "my app" && python -X utf8 "run all.py" 2>&1'}),
            ("Bash", {"command": "UTF8=1 ./venv/Scripts/python.exe jobs/run.py > x"}),
            ("PowerShell", {"command": "Set-Location x; node server.mjs"}),
            ("mcp__playwright__browser_navigate", {"url": "http://localhost:3000"}),
        ],
    )
    def test_allows_edit_followed_by_check(self, tmp_path, tool, tool_input) -> None:
        transcript = Transcript().human().edit().tool(tool, tool_input)
        assert self.stop(tmp_path, transcript) == 0

    @pytest.mark.parametrize(
        "command",
        [
            'echo "run pytest later"',
            "cat src/app.py",
            "python .agent/scripts/auto_fixer.py src/app.py",
            "python - <<'E'\nprint('pytest')\nE",
        ],
    )
    def test_other_commands_are_not_checks(self, tmp_path, command: str) -> None:
        call = {"command": command}
        transcript = Transcript().human().edit().tool("Bash", call)
        assert self.stop(tmp_path, transcript) == 2

    def test_ignores_docs_and_earlier_turns(self, tmp_path) -> None:
        docs_only = Transcript().human().edit("README.md")
        earlier_turn = Transcript().human().edit().human("thanks")
        assert self.stop(tmp_path, docs_only) == 0
        assert self.stop(tmp_path, earlier_turn) == 0

    def test_never_blocks_twice_in_a_row(self, tmp_path) -> None:
        transcript = Transcript().human().edit()
        assert self.stop(tmp_path, transcript, stop_hook_active=True) == 0

    def test_waits_for_background_work(self, tmp_path) -> None:
        tasks = [{"id": "1", "type": "shell", "status": "running"}]
        transcript = Transcript().human().edit()
        assert self.stop(tmp_path, transcript, background_tasks=tasks) == 0

    def test_escape_hatch(self, tmp_path, monkeypatch) -> None:
        monkeypatch.setenv("DEVBUREAU_ALLOW_UNVERIFIED", "1")
        assert self.stop(tmp_path, Transcript().human().edit()) == 0

    def test_missing_transcript_never_blocks(self, tmp_path) -> None:
        payload = {"transcript_path": str(tmp_path / "missing.jsonl")}
        assert run_hook("require_evidence.py", payload) == 0


# ── telemetry recovery ────────────────────────────────────────────────────────
class TestAdherenceCatchUp:
    """SessionEnd does not fire when an editor window is closed: half of the
    observed VS Code sessions were never recorded."""

    @pytest.fixture
    def adherence(self, tmp_path, monkeypatch):
        module = load_script("rule_adherence")
        monkeypatch.setattr(module, "LEDGER", tmp_path / "ledger.jsonl")
        return module

    @staticmethod
    def session(folder: Path, name: str, age_hours: float) -> Path:
        path = folder / f"{name}.jsonl"
        Transcript().human(entrypoint="claude-vscode").edit().save(path)
        stamp = time.time() - age_hours * 3600
        os.utime(path, (stamp, stamp))
        return path

    def test_records_only_finished_and_unseen(self, adherence, tmp_path) -> None:
        folder = tmp_path / "sessions"
        folder.mkdir()
        self.session(folder, "lost", 5)
        self.session(folder, "still-open", 0)
        current = str(self.session(folder, "current", 5))

        assert adherence.catch_up(current) == 1
        assert adherence.catch_up(current) == 0
        rows = adherence.load_rows()
        assert [row["session_id"] for row in rows] == ["lost"]
        assert rows[0]["entrypoint"] == "claude-vscode"

    def test_powershell_checks_count_as_evidence(self, adherence) -> None:
        check = {"command": "pytest -q"}
        transcript = Transcript().human().edit().tool("PowerShell", check)
        verdicts = adherence.evaluate(transcript.lines)["rules"]
        assert verdicts["fresh_evidence"] == "pass"

    def test_report_leaves_automated_sessions_out(self, adherence) -> None:
        rows = [{"entrypoint": "sdk-cli"}, {"entrypoint": "claude-vscode"}, {}]
        assert len(adherence.interactive(rows)) == 2
