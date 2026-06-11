# KIE.ai avatar video API quick reference

Used in Phase 5 KIE.ai branch only. Needs `KIE_AI_API_KEY` in `.env`.

> **CRITICAL — verify shape before use.** KIE.ai aggregates multiple
> upstream video models (Veo, Kling, Hailuo, etc.). Their unified API
> shape changes. Before writing the gen script in Phase 5, fetch current
> docs via `WebFetch` from https://kie.ai/api-docs or via Context7 MCP.

## Auth

Header: `Authorization: Bearer ${KIE_AI_API_KEY}`

## Generate video (async pattern)

Typical shape (verify before use):

```javascript
// 1. Submit job
const res = await fetch('https://api.kie.ai/v1/veo/generate', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.KIE_AI_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    prompt: 'SCENE: ... DIALOGUE: "..." VOICE: ...',
    model: 'veo-3.1',
    aspect_ratio: '9:16',
    duration: 8,
    reference_images: [
      'https://...01-portrait.jpg',
      'https://...02-wardrobe.jpg',
      'https://...03-setting.jpg',
    ],
    // OR base64-encoded images depending on endpoint
  }),
});
const { jobId } = await res.json();

// 2. Poll status
while (true) {
  const status = await fetch(
    `https://api.kie.ai/v1/veo/status/${jobId}`,
    { headers: { 'Authorization': `Bearer ${process.env.KIE_AI_API_KEY}` } }
  ).then(r => r.json());

  if (status.state === 'completed') {
    // 3. Download
    const videoUrl = status.output.video_url;
    const buf = Buffer.from(await fetch(videoUrl).then(r => r.arrayBuffer()));
    await fs.writeFile(`assets/avatar/clips/${name}.mp4`, buf);
    break;
  }
  if (status.state === 'failed') throw new Error(status.error);

  await new Promise(r => setTimeout(r, 5000));
}
```

## Reference image upload

KIE.ai typically accepts either:
- Public URLs (need to host the refs somewhere accessible)
- Base64-encoded inline (larger payload, simpler)
- Pre-signed upload URL via separate endpoint

Verify in current docs before picking.

## Pricing notes

Veo 3.1 via KIE.ai is metered per second of generated video. Typical
$0.50–$1.00 per 8s clip. 6 clips per video → roughly $3–$6 per generation
run. Inform user before kicking off batch.

## Rate limits

Concurrent jobs typically capped at 3-5. Skill should generate sequentially
or with limited parallelism.

## Fallback to Flow self-serve

If KIE.ai API returns rate-limit / billing errors, skill should fall back
to Flow self-serve path (just give user the prompts to paste manually).
