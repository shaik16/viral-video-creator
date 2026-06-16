---
name: maya-ugc
product: adori-ai
base_persona: maya
voice_summary: West-Coast Gen-Z, vocal fry, fast TikTok cadence, smirk-in-voice
---

# Maya — UGC variant (Gen-Z fashionista creator)

Variant of [[maya]] for brand/UGC promo videos. **Identity is locked by a single
master reference image** (`01-character.jpg`) used as the primary Veo ingredient
in EVERY clip — same face, same outfit, same background everywhere. This is the
fix for the consistency failure (clothes/pose/background drifting between clips).

## Look (LOCKED — identical in every clip)
**19-year-old** mixed Asian-American woman, **slim face**. Light freckles, warm
brown eyes. Dark-brown hair in a claw-clip half-up with loose front strands.
**Character already exists — user attaches her photo.** We do not generate a new
face; we only change her clothing via image-edit (see project `IMAGE-PROMPTS.md`).

**Outfit (Gen-Z fashionista — never changes):** oversized cropped herringbone
blazer in soft beige over a fitted white ribbed tank, chunky gold hoop earrings,
layered dainty gold necklaces, a couple of stacked rings. Trendy, fashion-forward
creator look — not formal/suit, not a plain t-shirt.

## Setting (LOCKED — identical in every clip)
Upscale boutique / vanity counter. White marble countertop in front of her, soft
natural daylight from camera-left, tastefully blurred shelves behind her with
minimalist product displays and a small vase of flowers. Warm premium retail
ambiance. Vertical 9:16, talking-head UGC selfie framing, head-and-upper-chest,
centered, eyes upper third.

## Master reference + ingredients
- `assets/avatar/references/01-character.jpg` — **MASTER**: her, locked outfit,
  boutique background, facing camera. Primary ingredient in EVERY clip.
- `assets/avatar/references/02-background.jpg` — clean boutique background plate
  (no person) for consistency / regen.
- (omit any style-board image — Veo metadata-leak failure mode)

## Consistency + realism directives (paste into EVERY video prompt)
```
CONSISTENCY: This is the exact same woman, wearing the exact same outfit (beige
cropped herringbone blazer over white ribbed tank, gold hoops, layered gold
necklaces), with the exact same hair and the exact same upscale boutique / marble
vanity background as the attached reference image. Do NOT change her clothing,
hair, jewelry, or the background between or within clips. She stays in the EXACT same position relative to the set as the reference image (behind the marble counter, hands resting on it), never stepping in front of it; camera distance, angle and framing fixed. Same framing every clip - continuity locked. Match the reference staging exactly.

FRAMING & MOVEMENT: She faces the camera directly the entire time, centered,
talking-head UGC selfie framing, stable locked shot, eyeline on the camera.
Natural, subtle, realistic body movement and hand gestures only — no turning away
left/right, no spinning, no sudden change of position or distance, no jump cuts.
Photorealistic, real human micro-movements, relaxed shoulders.
```

## Voice suffix (inherited — paste verbatim into every Veo prompt)
```
VOICE (constant across all clips): young American female, 22, neutral West-Coast
American accent, light vocal fry, slight Cali-uptalk on questions, fast TikTok
cadence, smirk-in-voice. Do not change accent or timbre between clips.
```

## Negative prompts (paste into every Veo prompt)
```
No outfit change. No background change. No turning away from camera. No spinning.
No change in body position or camera distance. No warped or extra fingers. No
on-screen text. No name graphics. No lower-third. No subtitles burned in. No
watermarks. No brand logos on clothing. No real product labels or brand names.
```

## Clothing-change prompts (character is provided — don't generate a new face)
The user attaches the existing character. Use image-edit to swap ONLY the clothing
and keep her exact identity (19yo, slim face, freckles, hair). Two looks:
- `01-character.jpg` — base Gen-Z outfit (cropped beige herringbone blazer over
  white ribbed tank, gold hoops + layered necklaces)
- `05-dress.jpg` — sage-green satin slip dress (s2 sentence-3 morph target)
Full prompt text lives in the project `IMAGE-PROMPTS.md`.

## Brand tokens
Inherited from [[maya]] (Adori AI light theme): coral accent
`oklch(0.5594 0.19 25.8625)`, Inter display, Geist Mono data, hero gradient
`linear-gradient(135deg, #fff5e6 0%, #ffe6e0 45%, #ffd4cc 100%)`,
logo `adori-logo-light.svg`, URL `adoriai.com`.

## Known failure modes (inherited + variant)
- All base-Maya modes apply: omit style-board ref, no real band/brand names,
  split speech >8s, dialogue only in `DIALOGUE:` block.
- **Outfit / pose / background drift between clips (the big one).** Cause: not
  pinning a master image, letting Veo invent wardrobe per clip. Fix: one master
  `01-character.jpg` as the primary ingredient in every clip + the CONSISTENCY +
  negative blocks above. Never describe a different outfit in any clip.
- **In-clip swap (s2):** serum → energy can morph in her hand; on sentence 3 her
  outfit morphs into the sage-green dress (`05-dress.jpg`) — the ONE intentional
  outfit change. Face, hair, framing, background stay identical; she must not turn
  or spin. Character image is the ONLY ingredient — describe serum/can/dress morphs
  in the ACTION text (attaching product stills causes hard-cuts).
- **Hands/fingers:** talking-head with a product in hand can warp fingers — add
  the no-warped-fingers negative and pick the cleanest take.
