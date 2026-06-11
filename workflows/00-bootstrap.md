# Phase 0 — Bootstrap

Run **once per video** when skill is first invoked. Creates the project
folder and `.env`.

## Steps

1. Ask user for video slug (kebab-case). Examples:
   - `adori-clipper-demo`
   - `my-saas-launch-vlog`
   - `nextjs-16-hot-take`

2. Decide project location. Default: `<cwd>/<slug>/`. Ask user if they want
   a different path.

3. Create folder tree (see `bootstrap/folder-tree.md`):
   ```bash
   mkdir -p <project>/{assets/{avatar/{references,clips},audio,stock,product},scripts}
   ```

4. Copy bootstrap files (skill folder → project):
   ```bash
   SKILL_DIR="$(dirname "$(readlink -f "$0")")"  # or hardcoded path to skill
   cp $SKILL_DIR/bootstrap/.env.example <project>/.env.example
   cp $SKILL_DIR/bootstrap/.env.example <project>/.env
   cp $SKILL_DIR/bootstrap/.gitignore <project>/.gitignore
   ```

5. Ask user via `AskUserQuestion` which keys they will populate:
   - ElevenLabs (recommended — TTS + caption timing)
   - Pexels (recommended — stock b-roll)
   - KIE.ai (optional — automated avatar gen; without it, use Flow self-serve)
   - Lemonfox (optional — STT fallback)

   Multi-select. Selection affects branches in later phases.

6. Tell user **explicitly**:
   > Open `<project>/.env` in your editor and paste keys for the providers
   > you selected. Do not paste keys here — they would leak into transcript
   > / shell history.

7. Wait for user confirmation. Then verify:
   ```bash
   cd <project>
   grep -c '=.\+' .env || echo "no keys populated"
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

- Folder structure exists
- `.env` file exists (may be empty — user fills in their editor)
- `.video-config.json` written
- User confirms keys are in `.env`

Proceed to `01-intake.md`.
