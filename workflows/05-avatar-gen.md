# Phase 5 — Avatar generation

Branch decision. Skip entirely if user chose "no avatar" in Phase 1.

## Avatar-only coverage (decide first)

For product/persona videos, default to **every scene carrying the avatar**.
Face scenes are obvious clips; "graphics" beats (step cards, CTA, montage) still
get a short Omni clip whose **VO + PiP bubble** covers the scene (see `pip-vo` in
`templates/scene-patterns.md`). So enumerate a clip for EVERY scene, not just the
talking-head ones — silent graphics scenes break the "made entirely with the
avatar" story. Only skip if the user explicitly wants silent/music-only beats.

## Lock ONE master character image (consistency — do this first)

The #1 reason multi-clip avatar videos look fake: the model reinvents the outfit,
pose, distance, and background on every clip. Prevent it (for the KIE.ai API branch,
the Omni **character** does most of this automatically — see Branch A):

1. Generate ONE **master image** of the persona — face + a SINGLE locked outfit +
   the locked background + the talking-head framing (`assets/avatar/references/
   01-character.jpg`). Plus a clean **background plate** (no person).
2. Upload the master as the **primary ingredient on EVERY clip**.
3. Put a **CONSISTENCY** block ("exact same woman, exact same outfit, exact same
   background as the attached reference — do not change") and a **FRAMING &
   MOVEMENT** block ("faces camera, centered, stable shot, natural subtle
   movement, no turning/spinning, no position change") in every prompt, plus
   negatives: `No outfit change. No background change. No turning away.`
4. Never describe a different outfit in any clip. The ONLY thing allowed to change
   is a product she holds (see in-clip morph below).

Pick a specific, locked outfit up front (match the user's style — e.g. Gen-Z
fashionista, not a plain t-shirt) and a single background. This beats per-clip
wardrobe/scene refs, which drift.

## In-clip product / outfit morph ("promote any brand" beat)

A single clip CAN morph seamlessly — but the fix is NOT to attach product stills.
Attaching product/outfit images as ingredients makes the model treat each as a
keyframe and **hard-cut** between them ("cut-paste"). Instead:

1. **Character master image is the ONLY ingredient.**
2. Describe the products/outfit **in words** in the `ACTION:` block, one morph per
   spoken sentence, with plain phrasing: "the serum bottle smoothly morphs IN HER
   HAND into a can"; "her top smoothly transforms into a dress."
3. The model is stochastic — if a take cuts, regenerate (same prompt, 2–3 tries).
4. Last resort only: split the beat into per-item 4s clips (character image only)
   and stitch a `cross-warp-morph` in HyperFrames.

(You may still write product image-gen prompts in `IMAGE-PROMPTS.md` for the
user's own reference, but they are NOT uploaded as clip ingredients.)

## Real product screenshots (for "how it's made" beats)

Don't fabricate product UI. Pull real screenshots from the product repo
(e.g. `adori-ai-v2/public`, or reuse `marketing-videos/adori-ai/assets/product/`)
into `assets/product/` and name them per step. More credible, zero design work.

## Decide branch

**Video model:** **Gemini Omni** on BOTH branches (variable 4/6/8/10s clips,
generates audio). Read `references/video-models.md` + `references/video-model-prompts.md`
first. Veo 3.1 is retired here — never write a Veo path or an 8s cap. If the user
names a different tool, ask its real clip-length limits and match them.

Ask user via `AskUserQuestion`:
- **KIE.ai automated** — needs `KIE_AI_API_KEY` in `.env`. Skill writes a script
  that builds an Omni voice + character, posts each scene prompt, polls, saves mp4s.
- **Self-serve (Google Flow)** — skill outputs prompt blocks. User pastes into Flow,
  generates 4–10s clips, drops into `assets/avatar/clips/`. Same model, so an API
  build and a Flow build are reproducible from the same prompts.

If user picks KIE.ai but `.env` has no key, warn and offer the self-serve path.

## Persona ref images (BEFORE either branch)

Two cases:

**A. Brand-new persona** — no character exists yet:
1. Read persona file → grab the ref-gen prompt.
2. Tell user to generate the character image(s) (Midjourney / Flux / Nano Banana)
   and save to `assets/avatar/references/`.
3. Wait for confirmation. Verify files exist.

**B. Reusing a persona with NEW clothing (very common — e.g. "use Maya but
different outfit")** — the character ALREADY exists and the user attaches it:
1. Do NOT generate a new face. Write **clothing-change image-edit prompts** that
   keep the exact identity/age/face and change ONLY the clothing (see persona file
   + `IMAGE-PROMPTS.md` pattern). Provide a base-outfit edit and, if a beat needs
   it, one alternate-garment edit.
2. Lock that outfit for the WHOLE video — never describe a different outfit per clip.
3. Deliver these image prompts in the SAME pass as the video prompts (one-shot).

## Branch A — KIE.ai automated (Gemini Omni + Nano Banana 2)

**Read `references/kie-ai-api.md` in full first** — it has every verified endpoint, field, and the
proven pipeline. The model is **`gemini-omni-video`** with `omni/audio` + `omni/character`. Do it in
this order, **human-review (and ideally user-approval) between each step** — the user may want to gate
images, then the character, then clips one-by-one:

1. **Images (Nano Banana 2, `/api/v1/jobs/createTask`).** Generate the locked character master (face
   + outfit + setting) + matching background plate + product/dress stills. Download → **human review**
   → regenerate any that drift. The master is the face Omni locks onto — get sign-off here.
2. **Voice (`/api/v1/omni/audio/create`).** Pick the preset `audio_id` whose timbre matches the
   persona (e.g. `aoede` for a young West-Coast female) + the persona VOICE block as
   `voice_description` → `kieAudioId`. Synchronous, free.
3. **Character (`/api/v1/omni/character/create`).** Upload the master → public URL; bind it +
   `[kieAudioId]` → `characterId`. Synchronous, free. **This one id locks identity AND voice across
   every clip** — it's the consistency mechanism (no per-clip refs needed). Confirm before clips.
4. **Clips (`gemini-omni-video`).** One clip per scene: `createTask` with the scene prompt +
   `character_ids:[characterId]` + native `duration` (4/6/8/10) + `resolution:"720p"` + `9:16`. Poll
   `recordInfo` → download. **No continuations, no dialogue-splitting** — each scene is one clip at its
   real length, with baked lip-synced audio. Describe any morph in words; pass NO product stills.
5. **Voice + compose.** Strip audio → silent variant (`ffmpeg -c:v copy -an`), extract the baked mp3
   → transcribe (Phase 7) → compose (Phase 8).

Write the gen scripts modeled on the verified, reusable set:
`projects/omni-avatar-adori/scripts/{kie.mjs,genimages.mjs,genavatar.mjs}` (copy + adapt). `kie.mjs`
already exposes `genImage`, `omniAudio`, `omniCharacter`, `omniVideo`, `uploadImage`, `download`,
`getCredits`. Build the gen scripts **step-gated** (e.g. `node scripts/genimages.mjs <step>`,
`node scripts/genavatar.mjs voice|character|clip <id>`) so each gate is a separate run; persist
`kieAudioId`/`characterId` to a state file so clips re-run without recreating them; retry transient
upstream errors; count credits (balance before/after via `/api/v1/chat/credit`).

Run with the key sourced from the shared root `.env` — **NEVER inline `KIE_AI_API_KEY=...`**:
```
cd <project> && set -a && source <workspace-root>/.env && set +a && node scripts/genimages.mjs base
cd <project> && set -a && source <workspace-root>/.env && set +a && node scripts/genavatar.mjs voice
cd <project> && set -a && source <workspace-root>/.env && set +a && node scripts/genavatar.mjs character
cd <project> && set -a && source <workspace-root>/.env && set +a && node scripts/genavatar.mjs clip s1
```

## Branch B — Self-serve (Google Flow, Gemini Omni)

Load `references/video-model-prompts.md` for the full template, ingredient rules,
morph rules, clothing-change flow, and the per-clip output format.

**One-shot delivery (required):** generate ALL prompts in one pass — every
clothing/character image-edit prompt, every product/ingredient still prompt, and
every clip prompt (4–10s) with the 4 verbatim persona blocks already pasted in.
Save `IMAGE-PROMPTS.md` + `FLOW-PROMPTS.md`. The user should be able to generate
the entire video without coming back to ask for more prompts.

**Ingredient rule:** the character master image is the ONLY reference attached to
each clip. Do NOT attach product/outfit stills (causes hard-cuts) — describe them
in the ACTION text. See `video-model-prompts.md` → Ingredient rules.

Per-clip block (durations 4–10s, set per scenes.yaml):

````markdown
### Clip s1-hook.mp4 — 8s
**Ingredients:** `01-character.jpg` only
```
SCENE: [attached reference image] <persona look + setting>
ACTION: <specifics; for swaps use "morphs IN HER HAND" phrasing>
DIALOGUE: "<exact words, ~2 words/sec for the duration>"
<CONSISTENCY block — verbatim from persona>
<FRAMING & MOVEMENT block — verbatim>
<VOICE block — verbatim>
<NEGATIVE block — verbatim>
```
**Save as:** `assets/avatar/clips/s1-hook.mp4`
````

**Settings:** Gemini Omni (Google Flow), 9:16 vertical, 4–10s per clip, highest res →
downscale to 1080×1920, audio ON. Reuse the persona blocks verbatim across clips —
the ONLY per-clip change is ACTION + DIALOGUE + duration. Save to
`<project>/FLOW-PROMPTS.md`.

## Verify

After user signals done:
```bash
ls -1 <project>/assets/avatar/clips/*.mp4 | wc -l
# Should match number of clips in scenes.yaml
```

Proceed to `06-stock-search.md`.
