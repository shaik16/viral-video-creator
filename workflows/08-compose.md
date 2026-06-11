# Phase 8 — Compose

Write `<project>/index.html`. Invoke `hyperframes` sub-skill for
composition authoring rules.

## STEP 0 — MANDATORY: read working reference FIRST

Before writing a single line, read:

1. `references/hyperframes-cheatsheet.md` — all 8 silent-bug rules
2. `examples/adori-blog-to-video-reference/index.html` — known-working
   composition that demonstrates every rule
3. `examples/adori-blog-to-video-reference/README.md` — rule → line map

**Do NOT write composition from memory.** This is how we shipped a silent
+ overlay-less video on the first run. Open the reference. Compare scene
by scene as you build.

## Starter file

Copy `templates/index.html.starter` → `<project>/index.html`. Replace
tokens:

| Token | Value source |
|-------|--------------|
| `__TOTAL_DURATION__` | sum of scene durations from scenes.yaml |
| `__BG__` | persona brand or default `#fafaf7` |
| `__INK__` | persona brand or `#0a0a0d` |
| `__ACCENT__` | persona brand or `oklch(0.5594 0.19 25.8625)` |
| `__FONT_DISPLAY__` | persona brand or `"Inter"` |
| `__SCENES__` | scene divs generated from scenes.yaml |
| `__MEDIA__` | video + audio tags from clips + voice |
| `__TIMELINE__` | GSAP timeline events |
| `__TRANSITIONS__` | shader transition entries |

## Hard rules (Adori postmortem — DO NOT VIOLATE)

1. **All `<video>` and `<audio>` are direct children of `#main`.** Not
   nested inside scene divs. Each one has `data-start` and `data-duration`.

2. **Scene divs use either:**
   - `style="opacity:0;"` if they're shader transition anchors
   - `style="visibility:hidden;"` otherwise, paired with `tl.set("#sN",
     { autoAlpha: 1/0 })` toggles

3. **Caption pills are dark by default:**
   ```css
   .caption-pill {
     background: rgba(10, 10, 13, 0.92);
     color: #ffffff;
     padding: 8px 16px;
     border-radius: 999px;
     font-family: var(--font-display);
     font-weight: 700;
   }
   .caption-pill.accent { background: var(--accent); color: var(--ink); }
   ```

4. **Every overlay element scoped to its scene.** Each pill has
   `visibility:hidden` start state. Toggle via autoAlpha. Never use one
   element across scenes.

5. **Persona ref images stay in the project, not the composition.** Only
   their derived clips ship in `<video>` tags.

## Pattern application

For each scene, paste the matching pattern snippet from
`templates/scene-patterns.md`. Replace placeholder selectors with this
scene's IDs.

## Word-onset driven timing

Read `assets/audio/all-words.json`. For each scene's word-driven elements
in scenes.yaml, generate `tl.set(selector, { autoAlpha: 1 }, word.start)`.

Example: 4 caption pills in s1, one per phrase:
```javascript
const s1Words = words.filter(w => w.scene === 's1');
const phrases = [
  { sel: '#s1-pill-1', startWord: 0, endWord: 3 },
  { sel: '#s1-pill-2', startWord: 4, endWord: 8 },
  // ...
];
phrases.forEach(p => {
  tl.set(p.sel, { autoAlpha: 1 }, s1Words[p.startWord].start);
  tl.set(p.sel, { autoAlpha: 0 }, s1Words[p.endWord].end);
});
```

## Shader transitions

Add `<shader-transition>` entries per `templates/scene-patterns.md` notes.

## Validate (BOTH required)

After write, run BOTH:

### 1. Lint (catches structural issues)
```bash
cd <project> && npx hyperframes lint
```

Must be 0 errors. Common errors:
- `media_missing_data_start` → add `data-start` to video/audio
- `video_nested_in_timed_element` → hoist to `#main` child
- `shader_anchor_not_opacity` → fix style on anchor scenes

### 2. Verify (catches silent + invisible bugs that lint MISSES)
```bash
cd <project> && node <skill-path>/scripts/verify-composition.mjs index.html
```

Checks 8 rules lint can't:
1. IIFE runtime vs ES module imports
2. Audio sidecar `<audio data-hf-track="vo">` per video
3. `class="scene clip"` + `data-start`/`data-duration` on every scene
4. `.pill-wrap` wrapper pattern (no `transform: translate` on `.pill` itself)
5. `window.__timelines["main"]` registration
6. Root composition required attrs
7. Shader anchor uses `opacity:0` not `visibility:hidden`
8. No GSAP `repeat: -1`

Must pass all 8. If any fail → fix before proceeding.

### Why both
Lint = HyperFrames-runtime validation. Verify = our hard-learned silent-bug
catches. The Adori Blog-to-Video v1 had 0 lint errors but was silent +
overlay-less because lint doesn't check for missing audio sidecars or
`class="clip"` on scenes.

Fix until both pass, then proceed to `09-render.md`.
