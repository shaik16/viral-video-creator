# Phase 9 — Render

Invoke `hyperframes-cli` sub-skill.

## Steps

1. **Lint AND verify** (both required, must be 0 errors / 0 issues):
   ```bash
   cd <project> && npx hyperframes lint
   node <skill-path>/scripts/verify-composition.mjs index.html
   ```

2. **Preview** (user reviews in browser):
   ```bash
   cd <project> && npx hyperframes preview
   ```
   Studio opens at `http://localhost:3002`. User scrubs through.

3. **Ask user**: any scene off? Any caption unreadable? Any motion off-tempo?
   - If yes → loop back to Phase 8 (compose) and fix specific scene.
   - If no → continue.

4. **Test render** (quick low-res):
   ```bash
   npx hyperframes render index.html -o test.mp4 --fps 30
   ```
   User checks output mp4.

5. **Final render**:
   ```bash
   npx hyperframes render index.html -o <slug>-final.mp4
   ```
   Default 1080×1920 / 30fps. For 4K source quality, downscale flag if
   needed.

6. **Distribution check**:
   - Upload `<slug>-final.mp4` to TikTok draft
   - Verify 9:16 fit, no caption clipping under TikTok UI overlays
   - Keep critical text in middle 60% of frame (safe zone)

## Output

Final mp4 in `<project>/`. README updated with render command for re-runs.

## Cleanup

Skill done. Tell user:
- Final video path
- How to re-render after asset edits
- Reminder to commit `.env.example` (NOT `.env`) if sharing project repo
- Pexels attribution required if used (`assets/stock/attributions.md`)
