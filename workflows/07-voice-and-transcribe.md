# Phase 7 — Voice + transcribe

Two sub-branches.

## Branch A — Has avatar clips (transcribe existing audio)

For each `assets/avatar/clips/*.mp4`:

### Step 1 — Extract audio
```bash
cd <project>
for f in assets/avatar/clips/*.mp4; do
  name="$(basename "$f" .mp4)"
  ffmpeg -y -i "$f" -vn -acodec libmp3lame -q:a 2 \
    "assets/audio/${name}.mp3"
done
```

### Step 2 — Transcribe word-level

**Preferred:** ElevenLabs STT (needs `ELEVENLABS_API_KEY`).
See `references/elevenlabs-api.md` for endpoint shape.

**Fallback:** Lemonfox (needs `LEMONFOX_API_KEY`).
Endpoint: `https://api.lemonfox.ai/v1/audio/transcriptions`
Pattern proven in Adori build:

```javascript
const form = new FormData();
form.append('file', new Blob([buf], { type: 'audio/mpeg' }), file);
form.append('response_format', 'verbose_json');
form.append('timestamp_granularities[]', 'word');
form.append('language', 'english');
```

Write `<project>/scripts/transcribe.mjs`. Run:
```bash
cd <project> && set -a && source .env && set +a && node scripts/transcribe.mjs
```

Output: `assets/audio/<clip-name>.words.json` per clip.

### Step 3 — Merge with timeline offsets

Each clip's words are relative to clip start. Merge by adding scene start
time from `scenes.yaml`:

```javascript
const allWords = [];
for (const scene of scenes) {
  const clip = scene.assets_needed.clip;
  const words = JSON.parse(await fs.readFile(`assets/audio/${clip}.words.json`));
  for (const w of words.words) {
    allWords.push({
      word: w.word,
      start: w.start + scene.time_start,
      end:   w.end   + scene.time_start,
      scene: scene.id,
    });
  }
}
await fs.writeFile('assets/audio/all-words.json', JSON.stringify(allWords, null, 2));
```

## Branch B — No avatar (VO-only video)

### Step 1 — TTS via ElevenLabs

Read dialogue per beat from `script.yaml`. For each, call ElevenLabs TTS:

```javascript
const res = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
  {
    method: 'POST',
    headers: {
      'xi-api-key': process.env.ELEVENLABS_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: dialogue,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }),
  }
);
const buf = Buffer.from(await res.arrayBuffer());
await fs.writeFile(`assets/audio/vo-${sceneId}.mp3`, buf);
```

Voice picked in Phase 1 or default `Rachel`. Browse voices at
`https://api.elevenlabs.io/v1/voices`.

### Step 2 — Transcribe TTS output

Same as Branch A Step 2 — TTS output goes through STT to get word timing.

## Done

`assets/audio/all-words.json` exists with shape:
```json
[
  { "word": "POV", "start": 0.0, "end": 0.4, "scene": "s1" },
  { "word": "47",  "start": 0.5, "end": 0.8, "scene": "s1" },
  ...
]
```

Proceed to `08-compose.md`.
