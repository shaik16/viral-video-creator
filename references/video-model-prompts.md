# Avatar video-model prompts (Gemini Omni)

Authoring reference for the avatar clips. **Read fully before writing any prompt.**
The same prompt blocks feed BOTH branches: pasted into Google Flow (self-serve), or
sent verbatim as the Omni API `input.prompt` (KIE.ai `gemini-omni-video`).
Deliver ALL prompts for a video in ONE pass (see "One-shot delivery" below) — do
not hand them out clip-by-clip and make the user come back.

## Model facts (verified June 2026 — do NOT guess)

| Model | Clip length | Notes |
|-------|-------------|-------|
| **Gemini Omni** ← only model | **variable 4 / 6 / 8 / 10s** | Multimodal T2VA / I2VA / **R2VA** (reference/ingredient images), generates video **with audio + lip-sync**, SynthID-watermarked. Set `duration` to the scene's real length — no 8s cap, no continuations. |

So: write each clip at its natural 4–10s length. (Veo 3.1 is retired here — it
capped at 8s and drifted; Omni's native durations + locked character replace it.)
(Sources: DeepMind Gemini Omni model card — see `video-models.md`.)

Omni interface terms: **R2VA = reference-to-video** — the "ingredient" images you
upload. On the API branch the **character** (image + voice) carries the look, so you
usually pass no extra reference images at all.

## Generation settings (every clip)

| Setting | Value |
|---------|-------|
| Model | Gemini Omni |
| Aspect | 9:16 vertical |
| Resolution | highest available → downscale to 1080×1920 |
| Duration | 4–10s (per clip; match the scene plan) |
| Audio | On (model generates lip-synced speech) |
| Reference images (R2VA) | character master image — see ingredient rules |

## Prompt structure

Labeled blocks so the model never mistakes metadata for dialogue:

```
SCENE: <persona look + setting, anchored to the attached reference image>
ACTION: <specific physical action; for morphs see product-morph rules>
DIALOGUE: "<exact words to speak>"
<CONSISTENCY block — verbatim>
<FRAMING & MOVEMENT block — verbatim>
<VOICE block — verbatim>
<NEGATIVE block — verbatim>
```

The 4 verbatim blocks (CONSISTENCY / FRAMING & MOVEMENT / VOICE / NEGATIVE) live
in the persona file. Paste them into EVERY clip unchanged — this is what keeps
outfit, background, framing, and voice identical across clips.

## Ingredient (R2VA) rules — the consistency + morph fixes

1. **Character master image is the ONLY ingredient on every clip.** It locks face,
   outfit, hair, background, framing.
2. **Do NOT attach product/outfit stills as ingredients.** The model treats extra
   images as keyframes and hard-cuts between them ("cut-paste"). Describe products
   in words instead.
3. **In-clip morph works** with character-image-only + plain phrasing
   ("the serum bottle smoothly morphs IN HER HAND into a can"; "her top smoothly
   transforms into a dress"). Numbered per sentence. See `templates/scene-patterns.md`
   → `product-morph`. The model is stochastic — if a take cuts, regenerate.
4. Only attach a second image (e.g. a dress look) if you split a beat into its own
   clip and need that exact garment.

## Spatial continuity lock (why one-shot builds stay consistent)

Reference build: `marketing-videos/adori-blog-to-video/FLOW-PROMPTS.md` generated
perfectly in ONE shot. Its trick: every clip's SCENE block **restates the set with
"same . same . same framing. Continuity locked."** - it never relies on just
"[attached image]". Copy that.

Two rules:
1. **Restate the lock in every SCENE block**, e.g.:
   `SCENE: same <persona>, same <outfit>, same <setting>, same framing. Continuity locked.`
2. **Anchor the body to fixed set elements.** "Standing behind the counter" drifts -
   the avatar wanders in front, hands move, camera distance changes. Pin it:
   `She stays BEHIND the marble counter the entire time, hands resting ON the
   counter, never stepping in front of it; camera distance and angle fixed.`
   Whatever staging the reference image shows, command it in words AND add
   "match the reference staging exactly."

If the master image shows her behind a counter, EVERY clip must say behind the
counter. The model won't infer it reliably from the image alone.

## Reusing a persona with NEW clothing (common request)

When the user wants the same avatar (e.g. Maya) in a different outfit:

- The **character already exists** — the user attaches their photo. Do NOT generate
  a new face.
- Write **clothing-change image-edit prompts** (keep exact identity/age/face, change
  ONLY clothing) — see persona file + `IMAGE-PROMPTS.md` pattern.
- Lock that new outfit for the WHOLE video. Don't invent a different outfit per clip.
- Provide the clothing-change prompt(s) AND any product/ingredient image prompts in
  the SAME message as the video prompts. One pass.

## One-shot delivery (do this — stop making the user re-ask)

In Phase 5, output a single `IMAGE-PROMPTS.md` + `FLOW-PROMPTS.md` pair that
contains EVERYTHING the user needs to generate the whole video without coming back:

- All character/clothing image-edit prompts (with identity-lock wording)
- All product/ingredient still prompts
- All N clip prompts (4–10s each), each with the 4 verbatim blocks already pasted in
- Exact filenames + which ingredient(s) attach to which clip

Be consistent: reuse the locked persona blocks verbatim. Do not reword the SCENE /
VOICE / NEGATIVE blocks between clips. The ONLY per-clip variation is ACTION +
DIALOGUE + (rarely) duration.

## Common failures → fixes

| Failure | Fix |
|---------|-----|
| Reached for Veo / 8s cap / "Extend" | Retired. Use Gemini Omni at the scene's native 4/6/8/10s; one clip per scene. |
| Outfit/pose/bg drift between clips | API branch: bind ONE Omni character (master image + voice) and reuse its `characterId` on every clip. Flow branch: character master image as sole ingredient + verbatim CONSISTENCY/FRAMING blocks. Never describe a new outfit. |
| Product swap hard-cuts ("cut-paste") | Remove product images from ingredients; describe morph in words. Regenerate if needed. |
| Reads "POV" / stage cues aloud | Put spoken words ONLY in `DIALOGUE:`; everything else in SCENE/ACTION. |
| Burns persona name onscreen | Drop any style-board/text ingredient; move cues to SCENE text. |
| Dialogue rushed / clipped | Too many words for the duration. Trim to ~2 words/sec (10s ≈ 18–22 words). |
| Brand logos on clothing/product | Add "no brand logos, no real labels" to NEGATIVE; products generic/unbranded. |

## Per-clip output format

````markdown
### Clip s1-hook.mp4 — 8s
**Ingredients:** `01-character.jpg` only
```
SCENE: ...
ACTION: ...
DIALOGUE: "..."
<CONSISTENCY> <FRAMING & MOVEMENT> <VOICE> <NEGATIVE>
```
**Save as:** `assets/avatar/clips/s1-hook.mp4`
````

After clips land: strip embedded audio from the mp4s into `clips/silent/` (so
preview doesn't double audio — see `hyperframes-cheatsheet.md` rule 2), extract
mp3 sidecars, transcribe, then build the composition.
