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
| 0 | `workflows/00-bootstrap.md` | Create project folder + `.env`, ask for API keys |
| 1 | `workflows/01-intake.md` | Idea, audience, length, vibe, blog URL fetch |
| 2 | `workflows/02-script.md` | Beat-by-beat script writing |
| 3 | `workflows/03-scene-plan.md` | Script → scene table + motion plan |
| 4 | `workflows/04-asset-list.md` | Derive folder structure + asset checklist |
| 5 | `workflows/05-avatar-gen.md` | Branch: KIE.ai automated OR Flow self-serve |
| 6 | `workflows/06-stock-search.md` | Pexels b-roll for non-avatar scenes |
| 7 | `workflows/07-voice-and-transcribe.md` | ElevenLabs TTS / STT word-timing |
| 8 | `workflows/08-compose.md` | Write HyperFrames `index.html` |
| 9 | `workflows/09-render.md` | Lint → preview → render |

## Hard rules

- **Never inline API keys on command line.** Always
  `set -a && source .env && set +a && node script.mjs`. Keys live in
  `<project>/.env` only.

### HyperFrames composition (8 non-negotiable rules)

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

### Always verify before render

```bash
npx hyperframes lint                                   # 0 errors required
node <skill>/scripts/verify-composition.mjs index.html  # 8 silent-bug rules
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

## Lessons baked in (don't repeat these)

- Veo metadata leak — drop style-board ref if name/role overlays appear
- Avatar invisible — never put opaque bg on `.scene` div
- Caption invisible — always dark pill, never raw text on bg
- Overlay leak across scenes — each text element scoped to its scene, own
  `visibility:hidden` start state, own autoAlpha toggle

Full list: `references/hyperframes-cheatsheet.md`.
