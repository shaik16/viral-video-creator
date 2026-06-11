# Pexels API quick reference

Free stock video + photo. Used in Phase 6.

> Verify current endpoints via Context7 MCP before generating scripts.
> Pexels API rate limits and response shapes change.

## Auth

Header: `Authorization: ${PEXELS_API_KEY}` (NO `Bearer` prefix)

Rate limit: 200 req/hour, 20,000/month (free tier).

## Search videos — `GET /videos/search`

```javascript
const url = new URL('https://api.pexels.com/videos/search');
url.search = new URLSearchParams({
  query: 'typing laptop',
  orientation: 'portrait',     // for 9:16 video
  size: 'large',               // ≥4K
  per_page: '5',
  page: '1',
});

const res = await fetch(url, {
  headers: { 'Authorization': process.env.PEXELS_API_KEY },
});
const { videos } = await res.json();
```

Response shape:
```json
{
  "videos": [{
    "id": 123,
    "url": "https://www.pexels.com/video/...",
    "user": { "name": "Photographer Name", "url": "..." },
    "video_files": [{
      "id": ...,
      "quality": "hd",
      "width": 1080,
      "height": 1920,
      "link": "https://videos.pexels.com/..../file.mp4"
    }]
  }]
}
```

Pick `video_files` entry with `height > width` (portrait) and
`width >= 1080`.

## Search photos — `GET /v1/search`

```javascript
const url = new URL('https://api.pexels.com/v1/search');
url.search = new URLSearchParams({
  query: 'morning coffee',
  orientation: 'portrait',
  size: 'large',
  per_page: '5',
});
```

Response → `photos[].src.original` for full-res URL.

## Download

Just GET the `link` / `src.original`. No auth needed for download.

## Attribution (REQUIRED by Pexels TOS)

Append to `assets/stock/attributions.md`:

```markdown
- "Video Title" by [Photographer Name](https://pexels.com/@photographer)
  from [Pexels](https://pexels.com/video/12345/)
```

Also mention "Stock footage from Pexels" in final video description.
