# viral-video-creator

Cross-agent skill for building viral 9:16 portrait videos
(TikTok/Reels/Shorts) end-to-end. Scaffolds project folder, brainstorms
script, manages reusable AI avatar personas, generates clips (KIE.ai or
Google Flow), syncs word-level captions, writes a HyperFrames composition,
renders to MP4.

Works in **Claude Code, Google Antigravity, Cursor**, and any agent that
reads `.md` skill/rule files.

## Install

```bash
git clone <this-repo> viral-video-creator
cd viral-video-creator
./install.sh                  # auto-detect agents, symlink into each
```

Other options:
```bash
./install.sh --claude         # only ~/.claude/skills/
./install.sh --antigravity    # only ~/.antigravity/skills/
./install.sh --cursor /path/to/project   # write .cursor/rules/ into project
./install.sh --copy           # copy instead of symlink (cross-machine share)
./install.sh --uninstall      # remove all symlinks
```

Restart your agent after install. Skill becomes discoverable via its
description.

## Use

In any installed agent, say things like:

- "Make a viral TikTok explaining Adori's clipper feature with Maya as host"
- "Turn this blog into a 30s short with an AI avatar"
- "Build a vlog-style explainer for Next.js 16 cache components"

Skill walks 10 phases:

1. **Bootstrap** — create project folder + `.env`, ask for API keys
2. **Intake** — idea, length, vibe, persona
3. **Script** — beat-by-beat dialogue
4. **Scene plan** — map beats to HyperFrames motion patterns
5. **Asset list** — checklist of what must exist
6. **Avatar gen** — KIE.ai automated OR Google Flow prompts (your choice)
7. **Stock b-roll** — Pexels search for non-avatar scenes
8. **Voice + transcribe** — ElevenLabs TTS/STT for word-level caption timing
9. **Compose** — write HyperFrames `index.html`
10. **Render** — lint → preview → render to MP4

## API keys (optional)

All keys are optional. Skill takes alternate branches when keys are
missing. Add what you have to `<project>/.env`:

| Key | Purpose | Without it |
|-----|---------|------------|
| `ELEVENLABS_API_KEY` | TTS + word-timing | Use Lemonfox fallback, or supply audio |
| `PEXELS_API_KEY` | Stock b-roll search | Supply your own b-roll |
| `KIE_AI_API_KEY` | Automated avatar gen | Skill gives you Flow prompts instead |
| `LEMONFOX_API_KEY` | STT fallback | Only if ElevenLabs STT unavailable |

**Security:** API keys never get passed inline on command line. Skill loads
them via `set -a && source .env && set +a && node script.mjs` pattern.

## Personas

Reusable AI avatar hosts. Each `personas/*.md` locks:
- Look + setting prose
- Voice description (copy verbatim into every Veo prompt)
- Reference image paths
- Negative prompts
- Known failure modes

Included:
- `maya` — Gen-Z creator host (Adori AI brand)

Add new ones by copying `personas/_template.md`.

## Output

A complete HyperFrames project:

```
my-video/
├── index.html         # composition, ready to render
├── assets/            # avatar clips, audio, stock, screenshots
└── my-video-final.mp4 # final render
```

## Sharing

This folder is its own git repo. Push to GitHub:

```bash
git remote add origin git@github.com:<user>/viral-video-creator.git
git push -u origin main
```

Teammates clone + run `./install.sh`. Skill becomes available in their
agent of choice.

## License

MIT (or whatever — set in repo).
