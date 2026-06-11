---
name: maya
product: adori-ai
voice_summary: West-Coast Gen-Z, vocal fry, fast TikTok cadence, smirk-in-voice
---

# Maya — Adori AI host

## Look
22-year-old mixed Asian-American woman. Light freckles. Warm brown eyes.
Messy dark-brown bun with chunky tortoiseshell claw clip, loose front
strands. Oversized faded vintage band tee in cream. Thin silver chain
necklace. White over-ear headphones resting around neck.

## Setting
Bedroom creator setup. Soft pink-and-cyan LED strip glow behind her. Ring
light catchlight in eyes. Blurred shelves with vinyl records and small plush.
Sticker-covered MacBook edge bottom-left of frame. Shot on Sony A7IV-look,
50mm f1.8, shallow depth of field, cinematic grade — warm highlights, cool
shadows. Vertical 9:16, head-and-shoulders, eyes upper third.

## Voice suffix (paste verbatim into every Veo prompt)

```
VOICE (constant across all clips): young American female, 22, neutral
West-Coast American accent, light vocal fry, slight Cali-uptalk on
questions, fast TikTok cadence, smirk-in-voice. Do not change accent or
timbre between clips.
```

## Reference images
- `assets/avatar/references/01-portrait.jpg` — hero face still
- `assets/avatar/references/02-wardrobe.jpg` — outfit detail close-up
- `assets/avatar/references/03-setting.jpg` — bedroom wide
- `assets/avatar/references/04-style-board.jpg` — **OMIT** if Veo overlays
  metadata text (see Known failure modes)

### Ref-gen prompt
```
portrait photo, 22-year-old mixed Asian-American woman, light freckles,
warm brown eyes, messy dark-brown bun with chunky tortoiseshell claw clip,
loose front strands, oversized faded vintage band tee in cream, thin silver
chain necklace, white over-ear headphones resting around neck. Bedroom
creator setup: soft pink-and-cyan LED strip glow behind her, ring light
catchlight in eyes, blurred shelves with vinyl records and a small plush,
sticker-covered MacBook edge bottom-left. Mid-expression, slight smirk, one
eyebrow raised, mouth slightly open like mid-sentence. Shot on Sony A7IV,
50mm f1.8, shallow depth of field, cinematic color grade, warm highlights
cool shadows. Vertical 9:16 framing, head-and-shoulders, centered, eyes
upper third. Photorealistic, sharp focus on face, natural skin texture.
--ar 9:16 --style raw --v 6
```

### Negative prompt for refs
```
cartoon, anime, plastic skin, beauty filter, oversaturated, fisheye,
hands visible, on-screen text, watermark
```

## Brand tokens (Adori AI light theme)
- `--bg: #fafaf7`
- `--surface: #ffffff`
- `--ink: #0a0a0d`
- `--accent: oklch(0.5594 0.19 25.8625)` (coral)
- `--muted: #6c6a64`
- Logo: `adori-logo-light.svg` (from
  `/Users/captain/Projects/work/adori-ai-v2/public/`)
- URL: `adoriai.com`
- Hero gradient: `linear-gradient(135deg, #fff5e6 0%, #ffe6e0 45%, #ffd4cc 100%)`
- Display font: Inter
- Data font: Geist Mono

## Negative prompts (always paste into Veo)
```
No on-screen text. No name graphics. No lower-third. No subtitles burned in.
No watermarks. No brand logos on clothing.
```

## Known failure modes

- **Veo metadata leak (Adori v1):** including `04-style-board.jpg` as
  ingredient caused Veo to burn `MAYA / 22-year, old / Mixeam Creator` as
  on-screen text and read POV/voice-description fields aloud. Fix: drop the
  style-board ingredient. Use only refs 01-03. Move style cues into the
  prompt text instead.

- **Brand-name leak:** prompt `Iron Maiden tee` caused logo distortion +
  text artifacts. Fix: say `vintage band tee` only, no real band names.

- **Voice drift on long clips:** Veo voice pitches higher after ~8s. Split
  any beat needing >8s of speech into two clips.

- **PoV-as-dialogue:** "POV: …" in prompt was read aloud by avatar. Fix:
  put dialogue in a clearly-labeled `DIALOGUE:` block, scene description
  in `SCENE:` block.
