#!/usr/bin/env python3
"""Generates images via an AI image model: Google Gemini API directly, or OpenRouter.
Usage:
    python generate_image.py --prompt "..." --output out.jpg --mode test
    python generate_image.py --prompt "..." --output out.jpg --reference logo.png --mode production
    python generate_image.py --batch batch.json --mode production --aspect 16:9
    python generate_image.py --list-models          # Gemini image models this key can use
    python generate_image.py --batch batch.json --emit-prompts assets/IMAGE-PROMPTS.md   # no key: Flow / Gemini app
Provider: GEMINI_API_KEY -> Gemini API; otherwise OPENROUTER_API_KEY -> OpenRouter.
Force one with --provider gemini|openrouter. Keys come from the environment or a local .env.
"""
import argparse
import base64
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

OPENROUTER_MODELS = {
    "test": "sourceful/riverflow-v2-fast",
    "production": "google/gemini-3.1-flash-image-preview",
}
# VERIFY: gemini image model ids change often; run --list-models and pass --model to override.
GEMINI_MODELS = {
    "test": "gemini-2.5-flash-image",
    "production": "gemini-2.5-flash-image",
}
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta"
KEY_NAMES = ("GEMINI_API_KEY", "OPENROUTER_API_KEY")


class ImageGenerationError(Exception):
    """The provider answered without a usable image."""


def load_env_file() -> None:
    env_path = Path(".env")
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        name, _, value = line.strip().partition("=")
        if name in KEY_NAMES and value and not os.environ.get(name):
            os.environ[name] = value.strip().strip('"').strip("'")


def post_json(url: str, payload: dict, headers: dict) -> dict:
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", **headers},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise ImageGenerationError(f"API returned {exc.code}: {body}") from exc


def read_reference(reference: str) -> tuple[str, str]:
    ref_path = Path(reference)
    mime, _ = mimetypes.guess_type(str(ref_path))
    return mime or "image/png", base64.b64encode(ref_path.read_bytes()).decode("ascii")


def openrouter_image(key: str, model: str, prompt: str, reference: str | None, aspect: str | None) -> bytes:
    content: list[dict] = [{"type": "text", "text": prompt + (f" Aspect ratio {aspect}." if aspect else "")}]
    if reference:
        mime, data = read_reference(reference)
        content.append({"type": "image_url", "image_url": {"url": f"data:{mime};base64,{data}"}})
    payload = {"model": model, "messages": [{"role": "user", "content": content}], "modalities": ["image", "text"]}
    body = post_json(OPENROUTER_URL, payload, {"Authorization": f"Bearer {key}"})
    images = body.get("choices", [{}])[0].get("message", {}).get("images", [])
    url = images[0].get("image_url", {}).get("url", "") if images else ""
    if not url.startswith("data:"):
        raise ImageGenerationError(f"no image in response (model={model})")
    return base64.b64decode(url.split(",", 1)[1])


def gemini_image(key: str, model: str, prompt: str, reference: str | None, aspect: str | None) -> bytes:
    parts: list[dict] = [{"text": prompt}]
    if reference:
        mime, data = read_reference(reference)
        parts.append({"inlineData": {"mimeType": mime, "data": data}})
    config: dict = {"responseModalities": ["TEXT", "IMAGE"]}
    if aspect:
        config["imageConfig"] = {"aspectRatio": aspect}
    payload = {"contents": [{"parts": parts}], "generationConfig": config}
    body = post_json(f"{GEMINI_BASE}/models/{model}:generateContent", payload, {"x-goog-api-key": key})
    for part in body.get("candidates", [{}])[0].get("content", {}).get("parts", []):
        if "inlineData" in part:
            return base64.b64decode(part["inlineData"]["data"])
    raise ImageGenerationError(f"no image in response (model={model}): {json.dumps(body)[:400]}")


def list_gemini_models(key: str) -> int:
    req = urllib.request.Request(f"{GEMINI_BASE}/models?pageSize=200", headers={"x-goog-api-key": key})
    with urllib.request.urlopen(req, timeout=60) as resp:
        models = json.loads(resp.read().decode("utf-8")).get("models", [])
    for model in models:
        name = model.get("name", "").removeprefix("models/")
        if "image" in name:
            print(name)
    return 0


def pick_provider(choice: str) -> tuple[str, str]:
    order = {"gemini": ["GEMINI_API_KEY"], "openrouter": ["OPENROUTER_API_KEY"], "auto": list(KEY_NAMES)}[choice]
    for name in order:
        if os.environ.get(name):
            return ("gemini" if name == "GEMINI_API_KEY" else "openrouter"), os.environ[name]
    raise ImageGenerationError(f"no API key set: {' or '.join(order)} (env var or .env file)")


def generate_one(provider: str, key: str, model: str, item: dict, aspect: str | None) -> bool:
    make = gemini_image if provider == "gemini" else openrouter_image
    try:
        data = make(key, model, item["prompt"], item.get("reference"), item.get("aspect", aspect))
    except ImageGenerationError as exc:
        print(f"ERROR: {item['output']}: {exc}", file=sys.stderr)
        return False
    out_path = Path(item["output"])
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(data)
    print(f"Generated: {item['output']}")
    return True


def emit_prompt_pack(items: list[dict], out_file: str) -> int:
    """No API key (e.g. a Google AI Pro plan used in Flow or the Gemini app): write the prompts for manual generation."""
    lines = [
        "# Image prompts (manual generation)",
        "",
        "Paste each prompt into Google Flow or the Gemini app, download the result and save it",
        "at the path shown, relative to this project's root. The page shows a placeholder until the file exists.",
        "",
    ]
    for n, item in enumerate(items, 1):
        lines += [f"## {n}. `{item['output']}`", "", f"**Aspect ratio:** {item.get('aspect', 'free')}", "", "```text", item["prompt"], "```", ""]
    out_path = Path(out_file)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"Prompt pack written: {out_file} ({len(items)} images)")
    return 0


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--prompt")
    parser.add_argument("--output")
    parser.add_argument("--reference")
    parser.add_argument("--batch", help="JSON array of {prompt, output, reference?, aspect?}")
    parser.add_argument("--mode", choices=["test", "production"], default="test")
    parser.add_argument("--provider", choices=["auto", "gemini", "openrouter"], default="auto")
    parser.add_argument("--model", help="Override the model id for the chosen provider")
    parser.add_argument("--aspect", help="Aspect ratio, e.g. 16:9, 3:4, 1:1")
    parser.add_argument("--list-models", action="store_true", help="List Gemini image models and exit")
    parser.add_argument("--emit-prompts", metavar="FILE", help="With --batch: write a Markdown prompt pack for manual generation (Flow, Gemini app); no API call, no key")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.emit_prompts:
        if not args.batch:
            print("ERROR: --emit-prompts needs --batch", file=sys.stderr)
            return 1
        return emit_prompt_pack(json.loads(Path(args.batch).read_text(encoding="utf-8")), args.emit_prompts)
    load_env_file()
    try:
        provider, key = pick_provider("gemini" if args.list_models else args.provider)
    except ImageGenerationError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    if args.list_models:
        return list_gemini_models(key)
    model = args.model or (GEMINI_MODELS if provider == "gemini" else OPENROUTER_MODELS)[args.mode]

    if args.batch:
        items = json.loads(Path(args.batch).read_text(encoding="utf-8"))
        ok = sum(generate_one(provider, key, model, item, args.aspect) for item in items)
        print(f"Batch complete: {ok}/{len(items)} succeeded ({provider}, {model})")
        return 0 if ok == len(items) else 1

    if not args.prompt or not args.output:
        print("ERROR: --prompt and --output are required (or use --batch)", file=sys.stderr)
        return 1
    item = {"prompt": args.prompt, "output": args.output, "reference": args.reference}
    return 0 if generate_one(provider, key, model, item, args.aspect) else 1


if __name__ == "__main__":
    sys.exit(main())
