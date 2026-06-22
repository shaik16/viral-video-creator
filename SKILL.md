---
name: viral-video-creator
description: Use when building any viral 9:16 portrait video (TikTok/Reels/Shorts) — product demo, feature explainer, blog walkthrough, vlog, hot take, announcement, anything short-form. Triggers on requests like "make a viral video about X", "create a TikTok for my product", "turn this blog into a short", "build a vertical promo with an avatar host", "vlog-style explainer". Bootstraps a project folder with .env (asks for ElevenLabs, Pexels, optional KIE.ai keys), brainstorms script + scenes with user, manages reusable avatar personas, branches between automated KIE.ai clip gen and Google Flow self-serve prompts, outputs a full HyperFrames composition ready to render.
---

# Viral Video Creator

Build a viral 9:16 portrait video end-to-end: project scaffold → script
brainstorm → scene design → avatar/voice gen → motion graphics → render.

Output is a HyperFrames HTML composition that renders to MP4 via
`npx hyperframes render`.

## When to use

- User wants any short-form vertical video (TikTok, Reels, Shorts)
- Product demos, feature walkthroughs, blog-to-video, vlogs, hot takes
- User has an idea but no script/scene plan yet
- User wants a locked AI avatar host across multiple videos

**Do NOT use for:** long-form horizontal videos, slide decks, audio-only,
existing finished videos that just need cuts.

## Workflow (follow in order)

Each phase has a workflow file. Read it when entering that phase.

| Phase | File | Purpose |
|-------|------|---------|
| 0 | `workflows/00-bootstrap.md` | Create project under `projects/<slug>/`; reuse the single root `.env` (never per-project) |
| 1 | `workflows/01-intake.md` | Idea, audience, length, vibe, blog URL fetch |
| 2 | `workflows/02-script.md` | Beat-by-beat script writing |
| 3 | `workflows/03-scene-plan.md` | Script → scene table + motion plan |
| 4 | `workflows/04-asset-list.md` | Derive folder structure + asset checklist |
| 5 | `workflows/05-avatar-gen.md` | Branch: KIE.ai automated (Gemini Omni API) OR Google Flow self-serve — same Omni model |
| 6 | `workflows/06-stock-search.md` | Pexels b-roll for non-avatar scenes |
| 7 | `workflows/07-voice-and-transcribe.md` | ElevenLabs TTS / STT word-timing |
| 8 | `workflows/08-compose.md` | Write HyperFrames `index.html` |
| 9 | `workflows/09-render.md` | Lint → preview → render |

## Hard rules

- **Never inline API keys on command line.** Always
  `set -a && source <workspace-root>/.env && set +a && node script.mjs`. Keys live
  in the SINGLE shared `.env` at the workspace root — reuse it, never a per-project copy.

### HyperFrames composition (10 non-negotiable rules)

Read `references/hyperframes-cheatsheet.md` in full before Phase 8.
Read the verified-working `examples/adori-blog-to-video-reference/index.html`
before writing any new composition.

1. **IIFE runtime, not ES modules.** Load `@hyperframes/core` via
   `<script src="…hyperframe.runtime.iife.js">`, NOT `import { initHyperFrames }`.
2. **Every `<video>` needs sibling `<audio data-hf-track="vo">`.** Videos
   are always `muted`. Missing audio sidecar = silent video.
3. **Every scene needs `class="scene clip"` + `data-start` + `data-duration`.**
   Missing `clip` class = scenes stack visible whole video.
4. **All `<video>`/`<audio>` are direct children of `#main`.** Never
   nested in scene divs.
5. **Centered pills/cards use wrapper divs** — `.pill-wrap` handles
   `transform: translateX(-50%)`, GSAP animates inner `.pill`. Otherwise
   scale/rotate clobbers centering.
6. **Non-anchor scenes:** `style="visibility:hidden"`. Shader-anchor
   scenes: `style="opacity:0"`.
7. **Caption pills must be dark bg + white text** by default
   (`rgba(10,10,13,0.92)`) for readability on any background.
8. **One persona per project.** Persona refs + voice locked across all clips.
9. **Every `<video>`/`<audio>` needs `data-track-index`** (scenes=0, videos=1,
   audios=2). Render tolerates missing it; the `<hyperframes-player>` preview plays
   all audio from t=0 at once (overlap). Enforced by verify rule 9.
10. **Point `<video>` at audio-stripped clips** (`ffmpeg -c:v copy -an
   clips/silent/x.mp4`); keep the mp3 on `<audio>`. Source clips retain embedded
   audio → players that ignore `muted` double it ("mumbling"). Render is unaffected.

### Always verify before render

```bash
npx hyperframes lint                                   # 0 errors required
node <skill>/scripts/verify-composition.mjs index.html  # 9 silent-bug rules
npx hyperframes preview                                # visual scrub
```

Lint alone does NOT catch silent audio or invisible overlays.
`verify-composition.mjs` does. Run BOTH.

### Other

- **Don't write skill files into the user's project folder.** Project gets
  composition + assets only. Skill stays in its own location.

## Persona registry

`personas/` holds locked avatars. Each `.md` has refs, voice description,
brand tokens, negative prompts, known failure modes.

- Reuse: user names persona ("use maya"). Skill skips persona setup.
- New: skill loads `personas/_template.md`, walks user through ref-image
  generation, saves new `personas/<name>.md`.

Existing personas:
- `personas/maya.md` — Adori AI host. Gen-Z creator, light theme, coral accent.

## Sub-skills to invoke

When entering these phases, invoke the matching skill:

- Phase 2 (script): `superpowers:brainstorming`
- Phase 8 (compose): `hyperframes` for composition rules
- Phase 7 (voice): `hyperframes-media` for TTS/STT if user prefers Whisper
- Phase 9 (render): `hyperframes-cli` for lint/preview/render

## API key matrix

| Key | Required? | Used in phase |
|-----|-----------|---------------|
| `ELEVENLABS_API_KEY` | Recommended | 7 (TTS, STT) |
| `PEXELS_API_KEY` | Recommended | 6 (stock b-roll) |
| `KIE_AI_API_KEY` | Optional | 5 (automated avatar branch) |
| `LEMONFOX_API_KEY` | Optional | 7 (STT fallback) |

If a key is missing, skill takes the alternate branch (e.g. no KIE.ai key →
Flow self-serve path).

## Cross-agent install

This skill is designed to run in **Claude Code, Antigravity, Cursor**, and
any agent that reads `.md` skill/rule files.

- Canonical source: `/Users/captain/Projects/personal/hyper/viral-video-creator/`
  with its own git repo.
- Install symlinks via `./install.sh` (see file for flags).
- Sharing: `git push` from canonical folder to GitHub fork.

## Quick reference — scene patterns

See `templates/scene-patterns.md` for full snippets. Common patterns:

- Face hook (slow push-in, char-stagger caption pills)
- Brand reveal (1-1.5s, ring shockwaves + logo bounce, no speech)
- Tile cascade (feature montage, activate on word onsets)
- Screenshot row (1290×2796 phone mockups, slide-up)
- Avatar hero (slow zoom, accent pills like `YOUR ___`)
- Mosaic everything-glow
- CTA close (shader light-leak in)
- **PiP-VO** (avatar voice narrates over a graphics scene; face in a circular
  corner bubble — keeps "avatar-only" coverage on non-face scenes)

## Avatar-only coverage (default for product/persona videos)

Unless the user opts out, **every scene must carry the avatar** — either face
full-frame OR avatar voice + a PiP bubble over graphics. Do NOT ship silent
motion-graphics scenes (step cards, CTA, montage) in an avatar video: generate a
short Omni Flash clip for that beat and use its VO (+ optional PiP). This is what makes
the whole thing read as "made entirely with the avatar." See the `pip-vo`
pattern. (`marketing-videos/adori-ai` is the reference build for this.)

## Lessons baked in (don't repeat these)

- Video model is **Gemini Omni** on BOTH branches (variable 4/6/8/10s, generates lip-synced audio).
  **KIE.ai API branch** = `gemini-omni-video` + `omni/audio` + `omni/character`; **self-serve** = the
  same model in Google Flow. Set each clip's `duration` to the scene's real length — no 8s cap, no
  dialogue-splitting, no continuations. Verify limits in `references/video-models.md`; follow
  `references/kie-ai-api.md` for the API path. (Veo 3.1 is retired — don't reintroduce it.)
- KIE.ai talking-head consistency — build ONE Omni **character** (master image + a voice from
  `omni/audio`) and pass that single `characterId` on every clip. It locks identity AND voice across
  all clips — the fix for the per-clip face/voice drift Veo suffered. See `references/kie-ai-api.md`.
- Not one-shot — handing out prompts clip-by-clip and making the user re-ask is a
  failure. Deliver ALL prompts (clothing/character image edits + ingredient stills
  + every clip prompt) in one `IMAGE-PROMPTS.md` + `FLOW-PROMPTS.md` pass. Reuse
  the persona's verbatim blocks; the ONLY per-clip change is ACTION + DIALOGUE +
  duration. See `references/video-model-prompts.md` → One-shot delivery.
- Reusing a persona with new clothing — the character already exists; the user
  attaches it. Write clothing-CHANGE image-edit prompts (lock identity/age/face,
  change only clothing) and lock that outfit for the whole video. Do NOT regenerate
  the face or vary the outfit per clip.
- Character drift across clips (clothes/pose/background change every clip = fake)
  — lock ONE master character image as the primary ingredient on every clip +
  CONSISTENCY/FRAMING/negative blocks. See `workflows/05-avatar-gen.md` → "Lock
  ONE master character image". Never describe a different outfit per clip.
- Veo metadata leak — drop style-board ref if name/role overlays appear
- Avatar invisible — never put opaque bg on `.scene` div
- Caption invisible — always dark pill, never raw text on bg
- Overlay leak across scenes — each text element scoped to its scene, own
  `visibility:hidden` start state, own autoAlpha toggle
- Silent graphics scene in an avatar video — wrong; cover it with avatar VO + PiP
  (see Avatar-only coverage above)
- In-clip product/outfit morph (one clip swaps items in-hand) — a single Omni clip
  CAN morph seamlessly (verified: `omni-avatar-adori` s2, serum→can→dress in 10s), but ONLY with the
  character (or master image) as the sole input + plain "morphs IN HER HAND" phrasing. Do NOT attach
  product/outfit stills as inputs — the model treats them as keyframes and hard-cuts ("cut-paste").
  See `templates/scene-patterns.md` → `product-morph`.
- Media missing `data-track-index` — render works but `preview.html`/live-server
  `<hyperframes-player>` plays every audio from t=0 at once (overlap in every clip).
  Put `data-track-index` on EVERY `<video>`/`<audio>` (scenes=0, videos=1, audios=2).
  Enforced by `verify-composition.mjs` rule 9.
- Preview double-audio — source `.mp4` clips keep their embedded audio after you
  extract the mp3 sidecar; players that ignore `muted` play both = mumbling. Point
  `<video>` at audio-stripped copies (`ffmpeg -c:v copy -an clips/silent/x.mp4`),
  keep `<audio>` on the mp3. Render is unaffected.
- "How it's made" steps — pull **real product screenshots** from the product repo
  (e.g. `adori-ai-v2` / `marketing-videos/adori-ai/assets/product/`) instead of
  fabricating UI; far more credible.

Full list: `references/hyperframes-cheatsheet.md`.
