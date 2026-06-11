# Google Flow (Veo 3.1) prompt structure

For the self-serve branch in Phase 5. User pastes these into Flow manually.

## Settings checklist (Flow UI)

| Setting | Value |
|---------|-------|
| Model | Veo 3.1 (hero quality) |
| Aspect | 9:16 vertical |
| Resolution | 4K |
| Duration | 4 / 6 / 8 / 10s (per clip) |
| Ingredients to Video | Upload 4 ref images |
| Audio | On — Veo generates lip-synced speech |
| Voice locking | On (Flow Jan-2026+ feature) |

## Prompt block template

Structure prompts with labeled sections so Veo doesn't mistake metadata
for dialogue (lesson from Adori v1).

```
SCENE: <persona setting verbatim from persona file>

ACTION: <specific physical action — head tilt, eye contact, gesture>

DIALOGUE: "<exact words to speak>"

<paste voice-suffix from persona file verbatim>

<paste negative prompts from persona file verbatim>
```

## Examples (from working Adori build)

### Hook clip (8s)
```
SCENE: bedroom creator setup, soft pink-and-cyan LED strip glow, ring
light catchlight in eyes, blurred shelves with vinyl records.

ACTION: smirks, leans into cam, sideways glance, raises eyebrow on "ONE",
hand gesture off-frame on "YOU". Beat between sentences.

DIALOGUE: "POV: you got 47 blog posts collecting dust and zero time to
film. What if ONE app turned any text into a video. With YOU in it.
Without you."

VOICE (constant across all clips): young American female, 22, neutral
West-Coast American accent, light vocal fry, slight Cali-uptalk on
questions, fast TikTok cadence, smirk-in-voice. Do not change accent
or timbre between clips.

No on-screen text. No name graphics. No lower-third. No subtitles
burned in. No watermarks. No brand logos on clothing.
```

## Common Veo failures (and the prompt fixes)

| Failure | Fix |
|---------|-----|
| Reads "POV" aloud | Use `DIALOGUE:` label so Veo knows what's spoken |
| Burns persona name onscreen | Drop style-board ingredient; move style cues to SCENE text |
| Voice drifts to higher pitch | Split into <8s clips, regen drifty one |
| Brand logos appear on clothing | Add "No brand logos on clothing" to negatives |
| Wrong ethnicity | Restate ethnicity at top of SCENE block, not just refs |

## Per-clip output format (skill generates this)

````markdown
### Clip 01-hook.mp4 (8s, 9:16)

**Settings:** Veo 3.1, 9:16 vertical, 8 seconds, 4K render.

**Ingredients (upload to Flow):**
- `assets/avatar/references/01-portrait.jpg`
- `assets/avatar/references/02-wardrobe.jpg`
- `assets/avatar/references/03-setting.jpg`

**Prompt:**
```
SCENE: ...
ACTION: ...
DIALOGUE: "..."

<voice suffix>

<negative prompts>
```

**Save as:** `assets/avatar/clips/01-hook.mp4`

---
````
