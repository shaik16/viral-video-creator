# Phase 0 — Bootstrap

Run **once per video** when skill is first invoked. Creates the project folder
**under `<workspace-root>/projects/<slug>/`** and **reuses the single root `.env`**
(creating one at the root only if none exists). Never a per-project `.env`; never
nested inside another project.

## Steps

1. Ask user for video slug (kebab-case). Examples:
   - `adori-clipper-demo`
   - `my-saas-launch-vlog`
   - `nextjs-16-hot-take`

2. Decide project location. **Default: `<workspace-root>/projects/<slug>/`** (the
   repo's `projects/` folder, per CLAUDE.md). NEVER nest a new project inside
   `marketing-videos/`, `launch-video/`, or any other existing project folder. Only
   ask the user if they want a path other than `projects/`.

3. Create folder tree (see `bootstrap/folder-tree.md`):
   ```bash
   mkdir -p <project>/{assets/{avatar/{references,clips},audio,stock,product},scripts}
   ```

4. **`.env` — reuse, never recreate per project.** First look for an existing
   `.env` at the workspace root (and up the tree from the project). If one exists,
   REUSE it — do NOT make a per-project `.env`. Later scripts source that root file:
   ```bash
   set -a && source <workspace-root>/.env && set +a && node script.mjs
   ```
   Only if NO `.env` exists anywhere, create ONE shared `.env` at the workspace root:
   ```bash
   cp $SKILL_DIR/bootstrap/.env.example <workspace-root>/.env   # only if none exists
   ```
   Always copy `.gitignore` into the project:
   ```bash
   SKILL_DIR="$(dirname "$(readlink -f "$0")")"  # or hardcoded path to skill
   cp $SKILL_DIR/bootstrap/.gitignore <project>/.gitignore
   ```

5. Check which keys the root `.env` ALREADY has (don't print values):
   ```bash
   grep -oE '^[A-Z_]+=.+' <workspace-root>/.env | grep -oE '^[A-Z_]+' || echo "none"
   ```
   If the keys you need are already there, **skip the ask entirely** — reuse them.
   Only `AskUserQuestion` for keys that are still missing:
   - ElevenLabs (recommended — TTS + caption timing)
   - Pexels (recommended — stock b-roll)
   - KIE.ai (optional — automated avatar gen; without it, self-serve path)
   - Lemonfox (optional — STT fallback)

6. Only if keys are missing, tell user **explicitly**:
   > Open `<workspace-root>/.env` and paste keys for the missing providers. Do not
   > paste keys here — they would leak into transcript / shell history.

7. Wait for user confirmation, then verify (root file):
   ```bash
   grep -c '=.\+' <workspace-root>/.env || echo "no keys populated"
   ```

8. Save user selections to `<project>/.video-config.json`:
   ```json
   {
     "slug": "<slug>",
     "branches": {
       "avatar_gen": "kie" | "flow" | "tbd",
       "stt": "elevenlabs" | "lemonfox" | "tbd"
     }
   }
   ```
   Used by later phases to skip already-decided questions.

## Done when

- Project folder exists under `<workspace-root>/projects/<slug>/`
- A single shared `.env` exists at the workspace root (reused if it was already
  there; created only if none existed) — NOT a per-project copy
- `.video-config.json` written
- Needed keys confirmed present in the root `.env`

Proceed to `01-intake.md`.
