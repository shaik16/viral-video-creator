---
name: <kebab-case-name>
product: <product-or-generic>
voice_summary: <one-line voice flavor>
---

# <Display Name>

## Look
Age, ethnicity, distinguishing features (freckles, hair color/style),
wardrobe (specific items, no brand names — Veo strips brands), accessories.

Be specific. "Brunette" drifts; "shoulder-length wavy dark brown hair with
face-framing strands and small gold hoops" doesn't.

## Setting
Where they're filmed. Lighting (ring light? Edison bulbs? sun?). Background
elements (blurred shelves, vinyl wall, plants). Camera distance + angle
implied by setting.

## Voice suffix (paste verbatim into every Veo prompt)

```
VOICE (constant across all clips): <age>, <gender>, <accent>, <timbre>,
<cadence>, <speech-quirks>. Do not change accent or timbre between clips.
```

## Reference images
Required 4 ingredients for Veo 3.1 Ingredients-to-Video:
- `assets/avatar/references/01-portrait.jpg` — hero face still
- `assets/avatar/references/02-wardrobe.jpg` — outfit detail
- `assets/avatar/references/03-setting.jpg` — wide background
- `assets/avatar/references/04-style-board.jpg` — mood/grade (optional)

How to generate refs: Midjourney v6 / Flux / SDXL with prompt below.

### Ref-gen prompt
```
<detailed character prompt for ref image gen — should produce the
exact look described above. Include --ar 9:16 --style raw --v 6 etc.>
```

### Negative prompt for refs
```
cartoon, anime, plastic skin, beauty filter, oversaturated, fisheye
```

## Brand tokens (optional — for product-bound personas)
- `--bg: <color>`
- `--accent: <color>`
- Logo path: `<filename>`
- URL: `<domain>`
- Hero gradient: `<linear-gradient(...)>`

## Negative prompts (always paste into Veo)
```
No on-screen text. No name graphics. No lower-third. No subtitles burned in.
```

## Known failure modes
List Veo/KIE failures observed. Examples:
- Veo burns persona name as overlay when style-board ref is included → drop ref
- Voice drifts to higher pitch in clips >8s → split into shorter clips
- (add as discovered)
