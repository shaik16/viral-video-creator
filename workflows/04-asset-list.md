# Phase 4 — Asset list

Derive everything that must exist before Phase 8 (compose) can run.

## Generate from scenes.yaml

For each scene, list its required assets:

- Avatar clip(s) — name + duration + dialogue
- Stock b-roll — search keywords + portrait orientation
- Product screenshots — path + dimensions
- Logos — path
- Audio bed (optional) — mood + BPM

## Output: checklist

Write to `<project>/ASSETS.md`:

```markdown
# Assets checklist

## Avatar clips (Phase 5)
- [ ] `assets/avatar/clips/01-hook.mp4` (8s) — dialogue: "POV: 47 blog posts…"
- [ ] `assets/avatar/clips/02-feature-montage.mp4` (10s) — dialogue: "Blog. Text. PDF…"
- [ ] ...

## Avatar references (Phase 5)
- [ ] `assets/avatar/references/01-portrait.jpg`
- [ ] `assets/avatar/references/02-wardrobe.jpg`
- [ ] `assets/avatar/references/03-setting.jpg`
- [ ] `assets/avatar/references/04-style-board.jpg` (optional — check persona)

## Stock b-roll (Phase 6)
- [ ] `assets/stock/01-typing-laptop.mp4` (portrait, ~3s clip)
- [ ] `assets/stock/02-paper-stack.jpg`
- [ ] ...

## Product screenshots (user supplies)
- [ ] `assets/product/00-landing.png`
- [ ] `assets/product/01-feature-grid.png`
- [ ] ...
```

## Duration sanity check

Sum all avatar clip durations. Should equal sum of speech beats. If clip
durations exceed beats, you're padding. If beats exceed clips, you're
truncating.

## Save

Commit `ASSETS.md` to project. Tell user: "Phase 5 will generate avatar
assets. Phase 6 will pull Pexels b-roll. You supply product screenshots
manually (drop into `assets/product/`)."

Proceed to `05-avatar-gen.md`.
