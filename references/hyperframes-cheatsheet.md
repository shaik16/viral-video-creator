# HyperFrames cheatsheet

Gotchas learned from the Adori AI build. Apply when writing composition
in Phase 8.

## Hard rules

1. **All `<video>` and `<audio>` are direct children of `#main`.**
   Nesting inside a scene div triggers
   `video_nested_in_timed_element` lint error.

2. **Every media element needs `data-start` and `data-duration`.**
   Missing → `media_missing_data_start` lint error.

3. **Shader anchor scenes use `style="opacity:0"`.** Not
   `visibility:hidden`.

4. **Non-anchor scenes use `style="visibility:hidden"` + autoAlpha
   toggles** via `tl.set("#sN", { autoAlpha: 1/0 }, time)`.

5. **Never call `.play()` on a video/audio.** HyperFrames runtime owns
   `currentTime`. Calling `.play()` breaks determinism + rendering.

## Common bugs

### Avatar invisible
Cause: `.scene` had `background: var(--bg)` covering the underlying video.
Fix: never put solid bg on `.scene`. Put bg on `.scene-bg` div inside
scenes that need one. Face-only scenes have no bg div.

### Caption invisible against background
Cause: white text on light bg, or vice versa.
Fix: always use dark caption pill `rgba(10,10,13,0.92)` + white text.
Coral accent pill is fine too. Never raw text on bg.

### Text overlay leaks across scenes
Cause: one element styled for multiple scenes, only one autoAlpha toggle.
Fix: each scene gets ITS OWN element. `#s5-line1`, `#s5-line2`, etc.
Each has `visibility:hidden` start state and own toggle pair.

### Lint passes but preview shows nothing
Cause: scene divs missing `style="visibility:hidden"` so all stack on top
of each other from frame 0.
Fix: every non-anchor scene starts hidden, gets toggled on.

### Shader transition blinks
Cause: anchor scene used `visibility:hidden` instead of `opacity:0`.
Shader can't blend transparent.
Fix: use `style="opacity:0"` on anchor scenes only.

### Media plays too early / late
Cause: `data-start` wrong, or media nested in scene div (HyperFrames can't
schedule nested media correctly).
Fix: hoist media to be child of `#main`, set `data-start` explicitly.

## Timing formula

Shader transition:
```
transition.time = scene_boundary - (duration / 2)
```

E.g. scene 5 ends at 37.5s, shader duration 0.5s →
`data-time="37.25"`.

## Required runtime imports

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script type="module">
  import { initHyperFrames } from '@hyperframes/core';
  import '@hyperframes/shader-transitions';
  // ...
  initHyperFrames({ main: tl });
</script>
```

`window.__timelines = { main: tl }` exposes the timeline for the runtime.

## Lint warnings vs errors

- **Errors block render.** Fix all.
- **Warnings** include file size, font face, etc. Non-blocking. The 18
  warnings on Adori final were all non-issues.

## Useful CLI flags

```bash
npx hyperframes lint               # 0 errors required
npx hyperframes inspect index.html # shows scene timing table
npx hyperframes preview            # Studio at localhost:3002
npx hyperframes render index.html -o out.mp4              # 1080×1920/30fps
npx hyperframes render index.html -o out.mp4 --fps 60     # high frame rate
npx hyperframes render index.html -o test.mp4 --start 8 --end 12   # range
```
