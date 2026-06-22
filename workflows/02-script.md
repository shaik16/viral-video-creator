# Phase 2 — Script

Beat-by-beat dialogue + voice direction. Invoke
`superpowers:brainstorming` sub-skill for back-and-forth design.

## Beat structure (45s default — scale for other lengths)

| Beat | Time | Purpose |
|------|------|---------|
| Hook | 0–4s | Pattern-interrupt question or POV statement. Stop the scroll. |
| Problem | 4–8s | Pain user feels. Make them nod. |
| Brand reveal | 8–10s | 1.5s max. Logo + tagline. No speech. |
| Solution / walkthrough | 10–35s | The meat. 2-4 beats. |
| Payoff | 35–42s | Show end result / outcome. |
| CTA | 42–45s | URL + sign-off (`Go.`, `I'm not your mom.`, etc.) |

## Rules

- **One thought per sentence.** Fragments OK.
- **No throat-clearing.** Cut "So, basically, what we do is…" → "We do X."
- **Show, don't say.** "We have AI image gen" → "Type 'cat'. Get cat."
- **Hard numbers.** "47 blog posts", not "lots of content".
- **Use the tone.** Gen-Z chaos = uptalk + smirk. NPR = considered pauses.
- **Match length to clip durations.** Gemini Omni clips are 4/6/8/10s (the model,
  both branches). Each beat = one clip at its natural length in that range; size the
  beat to a single clip rather than splitting. See `references/video-models.md`.
- **~2 words/sec.** A 10s clip ≈ 18–22 spoken words; 8s ≈ 14–18. Over that and the
  model rushes/clips the audio. Trim rather than overrun.

## Per-beat output

For each beat write:

```yaml
id: s1-hook
time: [0, 4]
type: face   # face | vo-only | brand-reveal | mosaic
dialogue: "POV: 47 blog posts collecting dust, zero time to film."
action: smirks, leans into cam, raises eyebrow on "ONE"
emotion: smirk-energy
```

## Hard limits

- Hook ≤ 4s. If yours is longer, cut.
- Brand reveal ≤ 1.5s, no speech.
- Total dialogue duration ≤ 80% of video length (need room for visuals to
  breathe).
- No more than 6 features in a montage beat — eyes blur past that.

## Save

Write to `<project>/script.yaml`. Proceed to `03-scene-plan.md`.
