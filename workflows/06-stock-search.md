# Phase 6 — Stock b-roll search

For scenes without avatar (transitions, mood shots, text-over-broll).
Skip if `PEXELS_API_KEY` not in `.env`.

## Pexels API

Load `references/pexels-api.md` for current endpoint shape.

Search endpoint: `https://api.pexels.com/videos/search`
Auth: header `Authorization: <PEXELS_API_KEY>` (no `Bearer`).
Required params:
- `query` — scene keyword
- `orientation=portrait`
- `size=large` (≥4K)
- `per_page=5`

## Generated script

Write `<project>/scripts/stock-search.mjs`:

```javascript
import fs from 'node:fs/promises';

const QUERIES = [
  { scene: 's3', query: 'typing laptop dark', duration_hint: 3 },
  // from scenes.yaml
];

for (const q of QUERIES) {
  const url = new URL('https://api.pexels.com/videos/search');
  url.search = new URLSearchParams({
    query: q.query,
    orientation: 'portrait',
    size: 'large',
    per_page: '5',
  });

  const res = await fetch(url, {
    headers: { 'Authorization': process.env.PEXELS_API_KEY },
  });
  const { videos } = await res.json();

  // Pick first portrait video file (≥1080w)
  const top = videos[0];
  const file = top.video_files.find(f => f.width >= 1080 && f.height > f.width);

  // Download to assets/stock/<scene>-<query>.mp4
  // Record attribution in assets/stock/attributions.md
}
```

Run via `set -a && source .env && set +a && node scripts/stock-search.mjs`.

## Attribution (required by Pexels TOS)

Append to `assets/stock/attributions.md`:

```markdown
- Video by <photographer name> from Pexels: <pexels url>
```

Mention attribution in video description / README of final video.

## User picks

If multiple matches per query, present top 3 thumbnails to user, let them
pick. Save chosen mp4, delete rest.

## Skip option

If user has their own b-roll, skip this phase. Skill checks `assets/stock/`
for user-supplied files first.

Proceed to `07-voice-and-transcribe.md`.
