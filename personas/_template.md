---
name: <kebab-case-name>
product: <product-or-generic>
voice_summary: <one-line voice flavor>
---

# <Display Name>

Default video model: **Gemini Omni Flash** (4–10s clips, generates audio). See
`references/video-models.md`. The blocks below paste verbatim into every clip.

## Look (LOCK it — identical in every clip)
Age, ethnicity, distinguishing features (freckles, hair color/style). ONE specific
wardrobe (specific items, no brand names — the model strips/garbles brands) +
accessories. Pick a single outfit and keep it across the whole video; do not vary
per clip.

Be specific. "Brunette" drifts; "shoulder-length wavy dark brown hair with
face-framing strands and small gold hoops" doesn't.

## Setting (LOCK it)
Where they're filmed. Lighting, background elements, camera distance/angle. One
setting for the whole video.

## Reference image (the consistency anchor)
- `assets/avatar/references/01-character.jpg` — **master**: face + locked outfit +
  setting + talking-head framing. This is the ONLY ingredient attached to every
  clip (locks identity/outfit/bg). Optionally `02-background.jpg` (clean plate).
- Do NOT attach product/outfit stills as clip ingredients — the model treats them
  as keyframes and hard-cuts. Describe products in the ACTION text instead.

**New persona:** generate the master with the ref-gen prompt below (Midjourney /
Flux / Nano Banana). **Reusing a persona with new clothing:** the character already
exists — the user attaches it; write a clothing-CHANGE image-edit prompt (keep
exact identity/age/face, change only clothing).

### Ref-gen / clothing-change prompt
```
<detailed prompt that locks the exact look + setting + 9:16 talking-head framing.
For clothing change: "Using the attached photo, keep her EXACT face/identity/age,
change ONLY the clothing to <outfit>.">
```

## Blocks to paste into EVERY clip (verbatim)

**VOICE:**
```
VOICE (constant across all clips): <age>, <gender>, <accent>, <timbre>, <cadence>,
<speech-quirks>. Do not change accent or timbre between clips.
```
**CONSISTENCY:**
```
CONSISTENCY: exact same person, exact same outfit (<outfit>), same hair, same
<setting> background as the attached reference image. Do NOT change clothing, hair,
or background between or within clips. Stay in the EXACT same position relative to the set as the reference (e.g. behind/at the <set element>, hands fixed), camera distance and framing fixed - continuity locked. Match the reference staging exactly.
```
**FRAMING & MOVEMENT:**
```
FRAMING & MOVEMENT: faces camera directly, centered, stable locked talking-head
framing, natural subtle movement only — no turning away, no spinning, no change of
position or camera distance. Photorealistic.
```
**NEGATIVE:**
```
No outfit change. No background change. No turning away. No warped fingers. No
on-screen text. No name graphics. No lower-third. No subtitles. No watermarks.
No brand logos on clothing. No real product labels or brand names.
```

## Brand tokens (optional — for product-bound personas)
- `--bg:` / `--accent:` / Logo path / URL / Hero gradient

## Known failure modes
- Outfit/pose/bg drift between clips → master image as sole ingredient + verbatim
  CONSISTENCY/FRAMING blocks; never describe a new outfit per clip.
- Product swap hard-cuts → don't attach product images; describe morph in words.
- Burns persona name onscreen → drop any style-board/text ingredient.
- Dialogue rushed → ~2 words/sec (10s ≈ 18–22 words); trim.
- (add as discovered)
