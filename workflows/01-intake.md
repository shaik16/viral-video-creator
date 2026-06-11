# Phase 1 — Intake

Gather everything needed to write a script.

## Required fields

Ask user (one `AskUserQuestion` if possible):

1. **What's the video about?**
   - Free-text idea, OR
   - Blog URL (skill will fetch + summarize)
   - Product/feature name
   - Existing transcript/audio file path

2. **Target length** (default 45s for TikTok algo sweet-spot):
   - 15s — quick hot take
   - 30s — single beat
   - 45s — multi-beat (recommended)
   - 60s — max viable
   - 90s+ — long-form (warn: TikTok caps engagement)

3. **Vibe / tone**:
   - Gen-Z chaos (fast, smirk, fragments)
   - Polished editorial (NPR-host, considered)
   - Dev nerdy (in-jokes, "actually" energy)
   - Calm pro (corporate-but-human)
   - Other (free text)

4. **Persona**:
   - List existing personas: `ls personas/ | grep -v '^_' | sed 's/\.md$//'`
   - User picks name OR says "create new" OR "no avatar (VO only)"
   - If "create new": branch to `personas/_template.md` flow before continuing
   - If "no avatar": Phase 5 (avatar gen) is skipped, Phase 7 uses TTS

5. **Brand tokens** — only if persona doesn't have them. Ask:
   - Repo path to pull globals.css from? OR
   - Manual: bg color, accent color, logo path, URL

## Optional intake actions

- If user gave blog URL: WebFetch → summarize key points + extract images
  (save to `assets/product/`).
- If user gave audio file: copy to `assets/audio/source.mp3`, skip TTS in
  Phase 7.
- If user gave product screenshots folder: list + offer to copy into
  `assets/product/`.

## Output

Append to `<project>/.video-config.json`:

```json
{
  "topic": "...",
  "length_sec": 45,
  "tone": "gen-z chaos",
  "persona": "maya",
  "source_type": "blog_url" | "feature" | "idea" | "transcript",
  "source_summary": "..."
}
```

Then proceed to `02-script.md`.
