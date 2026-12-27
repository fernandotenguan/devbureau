---
name: ai-image-generator
description: "Use when a visual asset needs to be generated from a text prompt — a photo-style hero image, an illustration, a mascot variant — and no suitable image already exists (check assets/stock first). Triggers: 'gera uma imagem de', 'generate an image of', 'crie uma ilustração para o post'. Calls an AI image-generation API via a deterministic script (test mode for cheap iteration, production mode for final output), supports reference images for brand consistency. Does NOT create HTML-based designs (use `carousel-design-system` + `visual-renderer` for text/layout-heavy slides — image models render text poorly)."
allowed-tools: Read, Write, Bash
---

# AI Image Generator

Generates visual assets from text prompts via an AI image model, called through a
deterministic script (Script-First — one prompt in, one image out, no judgment needed in
the call itself). Adapted from [renatoasse/opensquad](https://github.com/renatoasse/opensquad)
(MIT).

## Before generating — think twice

Image generation costs money and time. In order:
1. Check if a suitable image already exists in the project's/squad's assets folder.
2. Check if a free/open stock image or web search result works (see `content-research`).
3. Confirm the image is actually necessary for content quality.
4. Only generate when no existing alternative is good enough.
5. **Generate exactly what you need** — one image validates a concept, not three or five.

## Provider

Two providers, picked by which key exists (environment or a local `.env`, which is git-ignored):

| Key | Provider | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API directly | Key from Google AI Studio. Image models may require billing on the Google project; check before promising "free". |
| `OPENROUTER_API_KEY` | [OpenRouter](https://openrouter.ai) gateway (one key, many vendors) | The original opensquad choice. |

**No key, but a Google AI Pro / Gemini subscription (Flow, Gemini app)?** Those plans have no API, so generate by hand: `--batch batch.json --emit-prompts assets/IMAGE-PROMPTS.md` writes one block per image (target file, aspect ratio, prompt) for the user to paste into Flow or the Gemini app and save at the given path. The page references those paths and shows a designed placeholder until each file exists. Never drive the user's account in a browser to do this for them.

With both keys set, Gemini wins; force one with `--provider gemini|openrouter`. Model ids change often: run `--list-models` to see the Gemini image models the key can use, and pass `--model <id>` to override. `--aspect 16:9` (or `3:4`, `1:1`…) sets the frame, per item via `"aspect"` in a batch.

## Modes

| Mode | OpenRouter model | Gemini model | When |
|---|---|---|---|
| `test` (default) | `sourceful/riverflow-v2-fast` | `gemini-2.5-flash-image` | Iterating on composition/layout — not for final output |
| `production` | `google/gemini-3.1-flash-image-preview` | `gemini-2.5-flash-image` (override with a newer id from `--list-models`) | Only after the user approved the concept in test mode |

**Web design use (`design`):** generate imagery only after the Direction Brief fixes the art direction. Write prompts from the brief (palette hex values, light, lens, material, crop), never generic ("luxury watch, 4K").

**Always generate in `test` mode first.** Switch to `production` only for the approved
final deliverable.

## Usage

Single image:
```bash
python .agents/skills/ai-image-generator/scripts/generate_image.py \
  --prompt "A detailed description of the image" \
  --output "squads/<name>/output/assets/hero.jpg" \
  --mode test
```

With a reference image (logo, mascot, brand asset) for brand-consistent generation:
```bash
python .agents/skills/ai-image-generator/scripts/generate_image.py \
  --prompt "A banner featuring the logo prominently, centered" \
  --output "squads/<name>/output/assets/banner.jpg" \
  --reference "squads/<name>/assets/logo.png" \
  --mode production
```
Supported reference formats: PNG, JPEG, WEBP.

Batch (JSON array of `{"prompt", "output", "reference"(optional)}` objects):
```bash
python .agents/skills/ai-image-generator/scripts/generate_image.py \
  --batch "squads/<name>/output/assets/batch.json" --mode production
```

## Prompt guidelines

- Be specific about composition, lighting, style, mood.
- State aspect ratio/orientation when it matters ("portrait 3:4", "landscape 16:9").
- Include "hyper realistic, 4K quality" for photographic style.
- Avoid asking the model to render text — image models handle text poorly; use
  `carousel-design-system` + `visual-renderer` (HTML) for anything with words on it.

## Error handling

- Missing key → the script exits with a clear message; the user sets `GEMINI_API_KEY` or `OPENROUTER_API_KEY` in `.env` (never type a key for them).
- API error → script prints the error code/body and exits non-zero — surface this to the
  user rather than retrying silently.
- Batch mode reports a success/failure count per item; a partial batch is not "done".
