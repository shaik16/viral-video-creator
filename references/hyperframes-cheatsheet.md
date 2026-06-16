# HyperFrames cheatsheet (HARD-LEARNED)

Gotchas from real builds. These are not theoretical — every one was a bug
that broke a video. Apply when writing composition in Phase 8.

## NON-NEGOTIABLE structural rules

### 1. Use the IIFE runtime, not ES modules
Use the global IIFE bundles via `<script src>` — NOT ES module `import`:

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@hyperframes/core/dist/hyperframe.runtime.iife.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@hyperframes/shader-transitions/dist/index.global.js"></script>
```

ES module imports of `@hyperframes/core` (`import { initHyperFrames }`) fail
silently in preview because no bundler resolves them. Always use the IIFE
runtime — it self-initializes from `window.__timelines`.

### 2. Audio is SEPARATE from video — and EVERY media element needs `data-track-index`
Every video clip needs a sibling `<audio>` tag with `data-hf-track="vo"`.
Videos are always `muted` (browsers block unmuted autoplay anyway).
HyperFrames runtime plays audio tracks during preview + render.

**Every `<video>` and `<audio>` MUST also carry `data-track-index`.** Put videos
on one lane, audios on another, scenes on a third (e.g. scenes=0, videos=1,
audios=2). Same-track clips must not overlap in time.

```html
<video id="s1-video" class="full-video"
       src="./assets/avatar/clips/silent/01-hook.mp4"
       data-start="0" data-duration="6"
       data-track-index="1" muted playsinline></video>
<audio id="s1-audio"
       src="./assets/audio/01-hook.mp3"
       data-start="0" data-duration="6"
       data-track-index="2" data-hf-track="vo"></audio>
```

**If you skip the `<audio>` tag, the final video is SILENT.** This is the
#1 silent-video bug.

**If you skip `data-track-index` on media, RENDER still works but PREVIEW breaks.**
The render engine infers timing, but the `<hyperframes-player>` web component
(used by `preview.html` / live-server) can't schedule untracked audio and plays
**every clip's audio from t=0 at once** → overlapping "mumbling" in every clip.
Render hiding this is a trap — always set `data-track-index`. (`verify-composition.mjs`
rule 9 enforces it.)

**Preview double-audio gotcha:** after extracting the mp3 sidecar, the source
`.mp4` STILL contains its embedded audio track. Render honors `muted` (clean),
but `preview.html` / live-server ignore `muted` and play the video's audio AND
the sidecar at once → "mumbling"/noise. Fix: point `<video>` at an audio-stripped
copy (`ffmpeg -i clip.mp4 -c:v copy -an clips/silent/clip.mp4`) while `<audio>`
keeps the mp3. Then preview and render are both clean.

Audio mp3 must be extracted from the video clip via ffmpeg first:
```bash
for f in assets/avatar/clips/*.mp4; do
  name="$(basename "$f" .mp4)"
  ffmpeg -y -i "$f" -vn -acodec libmp3lame -q:a 2 "assets/audio/${name}.mp3"
done
```

### 3. Scenes MUST be `<div class="scene clip">` with timing
```html
<div id="s1" class="scene clip" data-start="0" data-duration="6"
     data-track-index="0">
  ...
</div>
```

Required attributes on every scene:
- `class="scene clip"` — `clip` is what makes runtime time-bound it
- `data-start` (seconds)
- `data-duration` (seconds)
- `data-track-index="0"` — required for compiler track layout

Missing `clip` class → scene stacks visible the whole video. This is the
#2 broken-composition bug.

### 4. Scene start state — `visibility:hidden` OR `opacity:0`
- **Non-anchor scenes:** `style="visibility:hidden"`. Toggle on via
  `tl.set("#sN", { autoAlpha: 1 }, time)`. autoAlpha sets BOTH visibility
  AND opacity.
- **Shader transition target scenes:** `style="opacity:0"`. Shader blends
  via opacity. Toggle via `tl.set("#sN", { opacity: 1 }, time)`.
- **First scene** (id `s1`) typically starts visible (no hidden style),
  toggled OUT at its end boundary.

### 5. ALL media as direct children of `#main`
Videos and audios must be siblings of scenes, not nested inside scene divs:

```html
<div id="main" data-composition-id="main" ...>
  <video id="s1-video" .../>     ← direct child ✓
  <audio id="s1-audio" .../>     ← direct child ✓
  ...
  <div id="s1" class="scene clip" ...>
    <!-- NO <video> here ✗ -->
  </div>
</div>
```

Nested → lint error `video_nested_in_timed_element`. Runtime won't schedule.

### 6. Pill centering — USE WRAPPERS, NOT `transform`
GSAP scale/rotate clobbers any CSS `transform` on the animated element.

**WRONG (breaks centering):**
```css
.pill { position: absolute; left: 50%; transform: translateX(-50%); }
```
```js
tl.fromTo("#pill", { scale: 0.7 }, { scale: 1 }, t);  // ← kills translateX
```

**RIGHT (wrapper handles centering, inner animates):**
```html
<div class="pill-wrap"><div class="pill" id="my-pill">Text</div></div>
```
```css
.pill-wrap { position: absolute; left: 50%; transform: translateX(-50%); }
.pill      { display: inline-block; transform-origin: center; }
```

Apply same wrapper pattern to product cards and any centered element GSAP
animates.

### 7. Root element required attributes
```html
<div id="main"
     data-composition-id="main"
     data-width="1080" data-height="1920"
     data-start="0" data-duration="49">
```

Missing any → lint error.

### 8. No infinite repeats — use finite counts
GSAP `repeat: -1` breaks deterministic capture. Use finite count
calculated from remaining duration:

```js
// 4.4s remaining, single cycle 2s, yoyo → repeat:1 fits
tl.to(".sparkle", { rotation: 360, duration: 2.0,
  yoyo: true, repeat: 1, ease: "sine.inOut" }, 44.6);
```

### 9. Hard-kill exits at scene boundaries
After a tween fades something out (`autoAlpha: 0` or `opacity: 0`),
add a `tl.set` hard-kill at the next scene start. Non-linear seeking
during render can otherwise land mid-fade and leave stale state.

```js
tl.fromTo("#ring", { scale: 0, opacity: 0.9 },
  { scale: 6, opacity: 0, duration: 0.85, ease: "expo.out" }, 6.05);
tl.set("#ring", { opacity: 0 }, 7.0);  // hard kill at scene boundary
```

### 10. Timeline registration
```html
<script>
  window.__timelines = window.__timelines || {};
  var tl = gsap.timeline({ paused: true });

  // ... all your tl.set / tl.from / tl.to / tl.fromTo calls ...

  window.__timelines["main"] = tl;
</script>
```

Key must match the root's `data-composition-id`. Runtime auto-discovers
on init.

## Video position classes

```css
.full-video {
  position: absolute; inset: 0;
  width: 100%; height: 100%;
  object-fit: cover;
  z-index: 2;
}
.pip-video {
  position: absolute;
  bottom: 80px; right: 60px;
  width: 360px; height: 360px;
  border-radius: 50%;
  object-fit: cover;
  border: 5px solid var(--accent);
  box-shadow: 0 24px 50px rgba(0,0,0,0.32);
  z-index: 40;
}
```

Apply via `class="full-video"` or `class="pip-video"` directly on
the `<video>` tag. Never try to animate video positioning from JS — fragile.

## Caption pill base styles

```css
.pill {
  display: inline-block;
  background: rgba(10, 10, 13, 0.92);
  backdrop-filter: blur(12px);
  color: #fff;
  padding: 18px 32px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 56px;
  letter-spacing: -0.01em;
  white-space: nowrap;
  box-shadow: 0 8px 24px rgba(10, 10, 13, 0.22);
  transform-origin: center;
}
.pill.accent  { background: var(--accent); color: var(--ink); }
.pill.lg      { font-size: 88px;  padding: 24px 48px; font-weight: 900; }
.pill.xl      { font-size: 120px; padding: 30px 56px; font-weight: 900; }
.pill.outline { background:#fff; color:var(--ink); border:4px solid var(--ink); box-shadow:8px 8px 0 var(--ink); }
.pill.url     { background:#fff; border:2px solid var(--border); display:inline-flex; align-items:center; gap:16px; }
```

Always dark bg + white text by default — guaranteed readable on any
background. Accent variant is OK on light backgrounds.

## Shader transitions

```html
<shader-transition id="trans-s7-s8" class="clip"
                   data-from="#s7" data-to="#s8"
                   data-shader="light-leak"
                   data-time="42.75" data-duration="0.5"
                   data-start="42.75"></shader-transition>
```

- `class="clip"` required for time-binding
- Target scene (`data-to`) uses `style="opacity:0"`, NOT `visibility:hidden`
- `data-time` and `data-duration` for the shader; `data-start` for runtime
- Anchor opens via `tl.set("#sN", { opacity: 1 }, time)`, NOT autoAlpha

Available shaders: `cinematic-zoom`, `light-leak`, `cross-warp-morph`,
`chromatic-burst`. See `@hyperframes/shader-transitions` README.

## Timeline formula

Shader transition timing:
```
transition.time = scene_boundary - (duration / 2)
```
Example: scene ends at 43.0s, shader duration 0.5s →
`data-time="42.75"`.

## Common bugs from real builds

### Avatar invisible / black frame
Cause: `.scene` has opaque `background: var(--bg)` covering video below.
Fix: never put solid bg directly on `.scene`. Put bg on `.scene-bg` div
inside scenes that need one (non-face scenes). Face scenes have no bg div.

### Composition silent
Cause: missed `<audio data-hf-track="vo">` elements. Videos are muted
by design.
Fix: extract mp3 per clip, add `<audio>` sibling tags.

### Overlays don't show
Cause: scene divs missing `class="clip"` — runtime never schedules them.
Fix: add `class="scene clip"` plus `data-start`/`data-duration` to every
scene div.

### Pills end up off-screen after animation
Cause: GSAP scale/rotate replaced CSS `transform: translateX(-50%)`.
Fix: wrap pill in a `.pill-wrap` that handles centering; GSAP animates
the inner `.pill`.

### Lint passes but preview shows nothing
Cause: scenes missing `visibility:hidden` start state, so they all stack
visible from frame 0.
Fix: every non-anchor scene starts hidden; toggle on/off via
autoAlpha.

### Shader transition blinks instead of blending
Cause: anchor scene used `visibility:hidden` instead of `opacity:0`.
Shader can't blend transparent elements.
Fix: anchor → `style="opacity:0"`. Show via `tl.set("#sN", { opacity: 1 })`.

### Media plays too early / late
Cause: missing or wrong `data-start`, or media nested in scene div.
Fix: every video/audio has explicit `data-start`/`data-duration`;
hoist to be child of `#main`.

### Veo metadata burned as overlay
Cause: `04-style-board.jpg` ingredient caused Veo to bake "MAYA / 22-year"
text into video.
Fix: drop the style-board ingredient. Use only refs 01-03.

### "POV:" read literally
Cause: Veo treats unlabeled prose as dialogue.
Fix: structure prompt with explicit `SCENE:`, `ACTION:`, `DIALOGUE:` blocks.

## Useful CLI flags

```bash
npx hyperframes lint              # 0 errors required (warnings OK)
npx hyperframes inspect index.html # scene timing table
npx hyperframes preview           # Studio at localhost:3002
npx hyperframes render index.html -o out.mp4
npx hyperframes render index.html -o out.mp4 --fps 60
npx hyperframes render index.html -o test.mp4 --start 8 --end 12
```

## Verifying composition before render

Quick sanity check after writing index.html:

1. `npx hyperframes lint` — 0 errors required
2. `npx hyperframes inspect index.html` — confirms scene timing table
3. `npx hyperframes preview` — scrub:
   - Scene 1 appears at t=0
   - All scenes show during their window (autoAlpha toggles)
   - Audio plays (every video clip has its mp3 sibling audio tag)
   - Captions readable against backgrounds
   - Avatar PiP positioned correctly (bottom-right circle)
   - Shader transitions blend cleanly (no blink)

If any of those fail → bug. Don't render until they all pass.
