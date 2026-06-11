# ElevenLabs API quick reference

Used in Phase 7. Loads `ELEVENLABS_API_KEY` from project `.env` via
`source` pattern — never inlined on command line.

> Verify current endpoints + payloads via Context7 MCP before generating
> scripts. ElevenLabs API evolves: TTS model IDs, STT shape, voice IDs
> change. Run `resolve-library-id` for `elevenlabs` then `query-docs`
> with the specific question.

## Auth

Header: `xi-api-key: ${ELEVENLABS_API_KEY}`

## TTS — `POST /v1/text-to-speech/{voice_id}`

```javascript
const res = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
  {
    method: 'POST',
    headers: {
      'xi-api-key': process.env.ELEVENLABS_API_KEY,
      'Content-Type': 'application/json',
      'Accept': 'audio/mpeg',
    },
    body: JSON.stringify({
      text: 'Hello world',
      model_id: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0,
        use_speaker_boost: true,
      },
    }),
  }
);
const audioBuffer = Buffer.from(await res.arrayBuffer());
```

Returns audio/mpeg. Save as `.mp3`.

## STT (word-timing) — `POST /v1/speech-to-text`

Endpoint shape (verify via Context7 before use):

```javascript
const form = new FormData();
form.append('file', new Blob([buf], { type: 'audio/mpeg' }), 'clip.mp3');
form.append('model_id', 'scribe_v1');
form.append('timestamps_granularity', 'word');
form.append('language_code', 'en');

const res = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
  method: 'POST',
  headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY },
  body: form,
});
const { words } = await res.json();
// words: [{ text, start, end, type }]
```

## Voice Changer — `POST /v1/speech-to-speech/{voice_id}`

For locking voice consistency across multiple Veo-generated clips.

```javascript
const form = new FormData();
form.append('audio', new Blob([buf], { type: 'audio/wav' }), 'in.wav');
form.append('model_id', 'eleven_english_sts_v2');

const res = await fetch(
  `https://api.elevenlabs.io/v1/speech-to-speech/${LOCKED_VOICE_ID}`,
  {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY },
    body: form,
  }
);
```

## List voices

```bash
curl -H "xi-api-key: $ELEVENLABS_API_KEY" \
  https://api.elevenlabs.io/v1/voices | jq '.voices[] | { name, voice_id }'
```

Popular defaults: `Rachel` (calm), `Adam` (deep), `Bella` (young female).
