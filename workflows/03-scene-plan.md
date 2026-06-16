# Phase 3 — Scene plan

Turn script beats into HyperFrames scenes + motion graphics plan.

## Scene table shape

For each beat, fill:

| Field | Example |
|-------|---------|
| `id` | `s1` |
| `time_start` | 0.0 |
| `time_end` | 8.0 |
| `dialogue` | "POV: 47 blog posts collecting dust…" |
| `pattern` | `face-hook` (from `templates/scene-patterns.md`) |
| `assets_needed` | clip `01-hook.mp4`, no product |
| `motion` | char-stagger caption pills timed to word onsets |
| `bg` | persona-default OR `hero-gradient` |
| `notes` | drop avatar opacity on outro frame for s2 shader transition |

## Pick pattern per beat

See `templates/scene-patterns.md` for the full catalog. Match by beat type:

| Beat type | Pattern |
|-----------|---------|
| Hook (face on cam) | `face-hook` |
| Brand reveal | `brand-reveal` |
| Feature list | `tile-cascade` |
| Step-by-step walkthrough | `screenshot-row` |
| Hero feature spotlight | `avatar-hero` |
| Everything-glow finale | `mosaic` |
| CTA close | `cta-pills` |
| Graphics beat in an avatar-only video | `pip-vo` (avatar VO + corner bubble) |
| "Promote any brand" in-hand swaps | `product-morph` (single clip, still ingredients) |

**Avatar-only rule:** in a persona/product video, every scene gets an avatar
clip — graphics beats use `pip-vo` (VO + bubble), never silent. See
`workflows/05-avatar-gen.md` → Avatar-only coverage.

## Shader transitions

Add transition entries when:
- Big visual shift (face → product grid)
- Hero moment lead-in
- Outro into CTA

Formula: `transition.time = scene_boundary - (duration / 2)`

Common picks:
- `cinematic-zoom` — moment of emphasis
- `light-leak` — warm payoff / CTA
- `cross-warp-morph` — between two different visual styles

Per `hyperframes` skill: anchor scenes get `style="opacity:0"`; non-anchor
scenes get `style="visibility:hidden"` + `tl.set` autoAlpha toggles.

## Word-onset timing (deferred)

Phase 7 produces `all-words.json` with absolute timeline offsets per word.
In the scene plan, mark where word-driven timing matters:

```yaml
captions:
  driver: word-onset   # vs fixed-grid
  source: ./assets/audio/all-words.json
  filter: scene == 's1'   # only s1 words
```

Phase 8 reads this to wire the GSAP timeline.

## Save

Write to `<project>/scenes.yaml`. Proceed to `04-asset-list.md`.
