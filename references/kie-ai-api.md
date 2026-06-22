# KIE.ai API — verified workflow (Nano Banana 2 + Gemini Omni)

End-to-end reference for generating a viral avatar video through the **KIE.ai** API.
**Every endpoint, field, and value here was verified on a real build** (`projects/omni-avatar-adori`,
June 2026) — not guessed. Follow this exactly when the user picks the KIE.ai branch.

> The KIE.ai video model is **Gemini Omni** (`gemini-omni-video`), NOT Veo. Omni does native
> 4/6/8/10s clips with **baked lip-synced audio** and a reusable **character** (image + voice) that
> locks identity AND voice across every clip — no 8s cap, no Extend, no last-frame stitching, no
> voice drift. (Veo 3.1 was the old path; it's gone — its 8s cap + broken Extend + per-clip voice
> drift are exactly what Omni fixes.)

> Needs `KIE_AI_API_KEY` in the single workspace-root `.env`. Never inline it on the CLI:
> `set -a && source <workspace-root>/.env && set +a && node script.mjs`.

## TL;DR pipeline (what actually works)

1. **Images first (Nano Banana 2).** Generate the locked character master (face + outfit + setting) +
   background plate + product/dress stills. Download, **human-review**, regenerate any that drift.
2. **Voice (Omni audio).** Create one reusable voice from a preset `audio_id` + a `voice_description`
   matching the persona. Returns a `kieAudioId`. (Synchronous.)
3. **Character (Omni character).** Bind the master image URL + `[kieAudioId]` into one `characterId`.
   This is the locked avatar (look + voice). (Synchronous.)
4. **Clips (Omni video).** For each scene, `createTask` with the scene prompt + `character_ids:[characterId]`
   + native `duration` (4/6/8/10). Poll → download. Each clip ships its own lip-synced audio. **No
   stitching, no continuations.**
5. **Voice + compose.** Strip audio → silent variant, extract the baked mp3, transcribe for word
   timing, build the HyperFrames composition.

Reusable client + scripts to copy: `projects/omni-avatar-adori/scripts/{kie.mjs,genimages.mjs,genavatar.mjs}`.

## Auth & conventions

- Base: `https://api.kie.ai`  ·  Header: `Authorization: Bearer ${KIE_AI_API_KEY}`, `Content-Type: application/json`
- **Video/image generation is async**: `createTask` returns a `taskId`; poll `recordInfo` until done.
  **Audio + character creation are synchronous** (return the id directly).
- Success envelope: `{ "code": 200, "msg": "success", "data": { ... } }`. `code !== 200` = error
  (402 = insufficient credits, 422 = validation, 429 = rate limit, 501 = generation failed).

---

## 1. Nano Banana 2 — image generation + editing

Text-to-image AND image-edit (multi-reference) on the same model.

**Create** — `POST /api/v1/jobs/createTask`
```json
{
  "model": "nano-banana-2",
  "input": {
    "prompt": "…(max 20000 chars)…",
    "image_input": ["https://…ref1.png", "https://…ref2.png"],   // optional, up to 14 — for EDITS
    "aspect_ratio": "9:16",     // 1:1 9:16 16:9 3:4 4:3 2:3 3:2 4:5 5:4 21:9 auto
    "resolution": "2K",         // 1K | 2K | 4K
    "output_format": "png"      // png | jpg
  }
}
```
→ `{ data: { taskId } }`

**Poll** — `GET /api/v1/jobs/recordInfo?taskId=<id>`
```
data.state ∈ waiting | queuing | generating | success | fail
data.resultJson  → JSON string → JSON.parse(...).resultUrls[0]   // the image URL
data.creditsConsumed                                              // ~12 cr per image
data.failMsg / data.failCode                                      // when state=fail
```

Usage:
- **Master character**: text-to-image from a full locked description (no `image_input`). This is the
  face Omni locks onto — review it carefully before building the character.
- **Edits** (dress swap, product-in-hand, background plate): pass the master's result URL in
  `image_input` and prompt "keep her EXACT face/identity, change ONLY …". Nano Banana 2 is strong
  at identity-locked edits.
- **Background plate**: edit the master with "remove the woman, keep the exact same background,
  counter, shelves, framing" — gives a plate that matches the character shot dimensionally.

---

## 2. File upload — host a local image, get a public URL

The Omni **character** endpoint needs a public `image_urls`. Nano Banana 2 result URLs are already
public and KIE-hosted, but they're short-lived; upload the downloaded master to be safe (and to host
any local ref).

**`POST https://api.kie.ai/api/file-base64-upload`**  *(host: `api.kie.ai`; `kieai.redpandaai.co`
is a working fallback)*
```json
{ "base64Data": "data:image/png;base64,iVBOR…", "uploadPath": "omni-avatar/refs", "fileName": "x.png" }
```
→ `{ data: { downloadUrl } }`  — public URL, **auto-deleted after ~3 days**.

---

## 3. Gemini Omni — voice (`/api/v1/omni/audio/create`)

Build ONE reusable voice for the persona. **Synchronous** — returns the id directly, no polling.

**Create** — `POST /api/v1/omni/audio/create`
```json
{
  "audio_id": "aoede",                      // REQUIRED — one of ~30 preset voices (enum)
  "name": "maya-ugc",                       // REQUIRED — max 210 chars
  "voice_description": "young American female, 22, light vocal fry, fast TikTok cadence…",  // optional, ≤20000
  "example_dialogue": "Hi, I'm Maya."        // optional, ≤120 chars
}
```
→ `{ data: { kieAudioId } }`  (free in practice — no credits observed)

**Preset `audio_id` voices** (pick the closest timbre, then refine with `voice_description`):
- Female: `achernar` (soft, high), `aoede` (brisk, mid), `laomedeia` (cheerful, mid-high)
- Male: `achird` (friendly, mid), `charon` (intellectual, low), `fenrir` (lively, younger)
- Genderless: `pulcherrima` (forward, mid-high)
- (~30 total; the API rejects an unknown id with a 422 listing valid values.)

---

## 4. Gemini Omni — character (`/api/v1/omni/character/create`)

Bind the master image + voice into one **reusable avatar**. **Synchronous.** The returned
`characterId` is the single thing that locks identity AND voice across every clip — this is the core
fix for the old per-clip drift.

**Create** — `POST /api/v1/omni/character/create`
```json
{
  "descriptions": "19yo mixed Asian-American Gen-Z creator, beige blazer over white tank, gold jewelry, boutique vanity bg…",  // REQUIRED
  "image_urls": ["https://…master.png"],    // REQUIRED — exactly 1, ≤20MB, public
  "audio_ids": ["<kieAudioId from §3>"],      // optional — the voice; MUST come from the omni/audio endpoint
  "character_name": "maya-ugc"                // optional
}
```
→ `{ data: { characterId, characterName, imageUrl } }`  (free in practice)

Reuse `characterId` on every clip. One character per persona per video.

---

## 5. Gemini Omni — video (`gemini-omni-video`, unified jobs API)

**Create** — `POST /api/v1/jobs/createTask`
```json
{
  "model": "gemini-omni-video",
  "input": {
    "prompt": "SCENE… ACTION… DIALOGUE: \"…\" …",   // REQUIRED, ≤20000 chars
    "character_ids": ["<characterId from §4>"],       // up to 3; locks look + voice
    "duration": "8",                                   // REQUIRED — "4" | "6" | "8" | "10" (string)
    "aspect_ratio": "9:16",                            // "16:9" | "9:16"
    "resolution": "720p",                              // "720p" | "1080p" | "4k" (default 720p — cheapest)
    "seed": 12345                                      // optional
  }
}
```
→ `{ data: { taskId } }`. Native dialogue audio is generated from the prompt + the character's voice
(lip-synced, baked into the mp4).

**Poll** — `GET /api/v1/jobs/recordInfo?taskId=<id>`  (same unified jobs endpoint as Nano Banana 2)
```
data.state ∈ waiting | queuing | generating | success | fail
data.resultJson  → JSON string → JSON.parse(...).resultUrls[0]   // the video URL
data.creditsConsumed
data.failMsg / data.failCode
```

**Inputs you usually DON'T pass** (keep them off to stay on the cheapest tier):
- `image_urls` — extra reference frames. The character already carries the look; skip it.
- `audio_ids` — a voice on the clip directly. The character already carries the voice; skip it.
- `video_list` — a source video to edit (max 100MB / 30s, segments ≤10s). **If you pass video input,
  the model decides the output length and `duration` is ignored.** We do text+character only → no
  video input → predictable length + cheapest price.

### Durations & the win over Veo
Omni clips are **native 4/6/8/10s** — set `duration` to the scene's real length. No 8s cap, no
Extend, no last-frame chaining, no dialogue-splitting across clips. Map each scene to one clip at its
natural length (e.g. 8/10/10/10/8). This is the whole reason we moved off Veo.

---

## 6. In-clip product / outfit morph (one clip, seamless)

A single Omni clip morphs cleanly with the **character only** as input — **describe the morph in
words** in the `ACTION:` block ("the serum bottle smoothly morphs IN HER HAND into a can"; "her top
transforms into a dress"), one morph per spoken sentence, with a soft tap/snap cue. **Never attach
product/dress stills** (`image_urls`) as extra inputs → the model treats them as keyframes and
hard-cuts ("cut-paste"). Verified seamless in `omni-avatar-adori` s2 (serum→can→dress in one 10s
clip). The model is stochastic — re-roll a clip if a morph ever cuts.

## 7. Robustness (bake into the gen script)

- **Resume:** persist `kieAudioId` + `characterId` to a state file so clips can be re-run without
  recreating the voice/character; skip clips whose mp4 already exists.
- **Retry transient upstream errors** ("Internal Error, Please try again later", 500/501/timeout)
  2–3× before giving up; don't let one failed clip abort the batch. (Seen once on a clip — a plain
  retry succeeded, and the failed attempt was **not** charged.)
- **Count credits:** read balance before/after via `GET /api/v1/chat/credit` (try
  `/api/v1/common/credit` as fallback); diff = consumed. Report it to the user.
- **Rate limit:** generate sequentially or ≤3–5 concurrent.

## 8. Credit reference (verified June 2026, 720p, no video input)

| Item | ~Credits |
|------|----------|
| Nano Banana 2 image (2K) | ~12 |
| Omni voice (audio/create) | 0 |
| Omni character (character/create) | 0 |
| Omni video — 4s | 90 |
| Omni video — 6s | 120 |
| Omni video — 8s | 150 |
| Omni video — 10s | 180 |

1080p / 4k and video-input jobs cost more — stay on 720p + no video input unless the user asks.
A 5-scene avatar video at 8/10/10/10/8s = **840** video + ~5 images (~60) ≈ **900**. Tell the user
the estimate before kicking off a batch, and the actual after.

## 9. Lessons learned (don't repeat)

- **Use the character, not per-clip refs/voice** — one `characterId` (image + `kieAudioId`) on every
  clip locks identity AND voice. This is what kills the cross-clip drift that plagued Veo.
- **Native durations** — set `duration` to the scene length (4/6/8/10). Don't split dialogue or
  chain clips; that was a Veo workaround and is obsolete.
- **Product-still keyframes hard-cut** — describe morphs in words, character only. Never pass product
  stills in `image_urls`.
- **Video input overrides duration** — if you ever pass `video_list`, the model picks the length and
  `duration` is ignored. Keep it text+character only for predictable, cheap clips.
- **audio_ids on character must come from `omni/audio`** — you can't invent a voice id.
- **Upload host** — base64 upload is `api.kie.ai/api/file-base64-upload` (NOT under `/api/v1/`);
  uploaded URLs expire in ~3 days.
- **Run dir** — scripts use relative paths (`assets/…`); `cd` into the project and source the
  **absolute** `.env` path in background runs.
