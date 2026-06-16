# Scene patterns

Reusable scene snippets battle-tested in the Adori AI build. Paste into
`index.html`, replace placeholder selectors.

## Pattern: face-hook

Full-frame avatar speaking. Caption pills appear on word onsets.

```html
<!-- VIDEO TAG must be direct child of #main, NOT inside scene div -->
<video id="s1-avatar" muted playsinline
       data-start="0" data-duration="8"
       src="./assets/avatar/clips/01-hook.mp4"
       style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
              visibility:hidden;"></video>

<div id="s1" class="scene" style="visibility:hidden;">
  <div id="s1-pill-1" class="caption-pill" style="visibility:hidden;
       position:absolute;bottom:30%;left:50%;transform:translateX(-50%);">
    POV
  </div>
  <div id="s1-pill-2" class="caption-pill accent" style="visibility:hidden;
       position:absolute;bottom:24%;left:50%;transform:translateX(-50%);">
    47 blog posts
  </div>
  <!-- ... more pills ... -->
</div>
```

GSAP:
```javascript
tl.set("#s1-avatar", { autoAlpha: 1 }, 0);
tl.set("#s1", { autoAlpha: 1 }, 0);
tl.set("#s1-pill-1", { autoAlpha: 1 }, wordTime("POV"));
tl.set("#s1-pill-1", { autoAlpha: 0 }, wordTime("47") - 0.1);
// ...
tl.set("#s1", { autoAlpha: 0 }, 8);
tl.set("#s1-avatar", { autoAlpha: 0 }, 8);
```

## Pattern: brand-reveal (1.5s, no speech)

```html
<div id="s2" class="scene" style="visibility:hidden;">
  <div class="scene-bg" style="position:absolute;inset:0;
       background:var(--hero-gradient);"></div>
  <svg id="s2-ring" class="shockwave"><!-- ring shape --></svg>
  <img id="s2-logo" src="./assets/logo.svg"
       style="position:absolute;top:50%;left:50%;
              transform:translate(-50%,-50%) scale(0);">
  <div id="s2-tagline" class="caption-pill">YOUR TAGLINE</div>
</div>
```

GSAP:
```javascript
tl.set("#s2", { autoAlpha: 1 }, 8);
tl.fromTo("#s2-logo", { scale: 0 }, { scale: 1, duration: 0.4,
          ease: "back.out(1.8)" }, 8);
tl.fromTo("#s2-ring", { scale: 0, opacity: 0.8 },
          { scale: 3, opacity: 0, duration: 1, ease: "power3.out" }, 8);
tl.set("#s2", { autoAlpha: 0 }, 9.5);
```

## Pattern: tile-cascade

Feature montage. N tiles activate on word onsets.

```html
<div id="s3" class="scene" style="visibility:hidden;">
  <div class="tile-grid" style="display:grid;grid-template-columns:repeat(3,1fr);
       gap:16px;padding:40px;">
    <div id="s3-t1" class="tile" style="visibility:hidden;">Blog</div>
    <div id="s3-t2" class="tile" style="visibility:hidden;">Text</div>
    <div id="s3-t3" class="tile" style="visibility:hidden;">PDF</div>
    <!-- ... -->
  </div>
</div>
```

GSAP:
```javascript
['s3-t1','s3-t2','s3-t3'].forEach((id, i) => {
  const word = wordAt('s3', i);
  tl.fromTo(`#${id}`, { autoAlpha: 0, y: 20 },
            { autoAlpha: 1, y: 0, duration: 0.3, ease: "power3.out" },
            word.start);
});
```

## Pattern: screenshot-row

3 phone mockups slide up sequentially.

```html
<div id="s4" class="scene" style="visibility:hidden;">
  <div class="phone-row" style="display:flex;gap:24px;justify-content:center;
       align-items:flex-end;padding:40px 20px;">
    <img id="s4-p1" class="phone" src="./assets/product/03-clipper.png">
    <img id="s4-p2" class="phone" src="./assets/product/04-ai-image.png">
    <img id="s4-p3" class="phone" src="./assets/product/05-ai-video.png">
  </div>
</div>
```

```css
.phone {
  width: 280px;
  border-radius: 32px;
  box-shadow: 0 40px 80px rgba(0,0,0,0.3);
}
```

GSAP:
```javascript
['s4-p1','s4-p2','s4-p3'].forEach((id, i) => {
  tl.fromTo(`#${id}`, { y: 100, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
            19.5 + i * 0.6);
});
```

## Pattern: avatar-hero

Slow zoom on persona while accent pills cascade.

```html
<video id="s5-avatar" muted playsinline data-start="27.5" data-duration="10"
       src="./assets/avatar/clips/04-hero.mp4"
       style="position:absolute;inset:0;width:100%;height:100%;
              object-fit:cover;visibility:hidden;"></video>

<div id="s5" class="scene" style="visibility:hidden;">
  <div id="s5-line1" class="caption-pill accent" style="visibility:hidden;">
    YOUR face
  </div>
  <div id="s5-line2" class="caption-pill accent" style="visibility:hidden;">
    YOUR voice
  </div>
  <div id="s5-line3" class="caption-pill accent" style="visibility:hidden;">
    YOUR creator
  </div>
</div>
```

GSAP — slow zoom on avatar + sequential pills:
```javascript
tl.set("#s5-avatar", { autoAlpha: 1 }, 27.5);
tl.to("#s5-avatar", { scale: 1.08, duration: 10, ease: "none" }, 27.5);

tl.set("#s5-line1", { autoAlpha: 1 }, wordTime("face"));
tl.set("#s5-line1", { autoAlpha: 0 }, wordTime("voice") - 0.1);
// ...
```

## Pattern: mosaic (everything-glow)

12-cell grid all pulsing.

```html
<div id="s6" class="scene" style="visibility:hidden;">
  <div class="mosaic" style="display:grid;grid-template-columns:repeat(3,1fr);
       grid-template-rows:repeat(4,1fr);gap:8px;padding:40px;height:100%;">
    <div class="mcell">Blog</div>
    <div class="mcell">Text</div>
    <!-- ... 12 cells ... -->
  </div>
  <img class="brand-logo" src="./assets/logo.svg">
  <div class="url">yourdomain.com</div>
</div>
```

GSAP — all cells pulse together:
```javascript
tl.fromTo(".mcell", { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.4, stagger: 0.05 }, 37.5);
tl.to(".mcell", { boxShadow: "0 0 40px var(--accent)", duration: 0.4,
       repeat: -1, yoyo: true }, 38);
```

## Pattern: cta-pills

Final CTA with URL + sign-off.

```html
<div id="s7" class="scene" style="opacity:0;">  <!-- shader anchor -->
  <div class="scene-bg" style="position:absolute;inset:0;
       background:var(--hero-gradient);"></div>
  <div id="s7-url" class="caption-pill" style="visibility:hidden;">
    <img src="./assets/logo.svg" style="height:1em;vertical-align:middle;">
    yourdomain.com
  </div>
  <div id="s7-cta" class="caption-pill" style="visibility:hidden;
       font-size:3rem;">Go.</div>
  <div id="s7-tag" class="caption-pill accent" style="visibility:hidden;">
    I'm not your mom.
  </div>
</div>
```

GSAP:
```javascript
tl.set("#s7-url", { autoAlpha: 1 }, 45.5);
tl.set("#s7-cta", { autoAlpha: 1 }, 46.5);
tl.set("#s7-tag", { autoAlpha: 1 }, 47.5);
```

## Pattern: pip-vo (avatar voice over graphics + corner bubble)

Use for any non-face scene in an **avatar-only** video — step cards, CTA,
montage. The Veo clip's audio narrates; the avatar's face shows in a small
circular bubble so the avatar is present even when graphics own the frame.

```html
<!-- clip: muted video + its audio sidecar, direct children of #main -->
<video id="s4-pip-vid" muted playsinline data-start="24" data-duration="8"
       src="./assets/avatar/clips/s4-how-its-made.mp4"
       style="position:absolute;bottom:48px;right:48px;width:320px;height:320px;
              object-fit:cover;border-radius:50%;border:4px solid var(--accent);
              box-shadow:0 20px 50px rgba(0,0,0,0.35);visibility:hidden;"></video>
<audio id="s4-pip-aud" data-hf-track="vo" data-start="24"
       src="./assets/audio/s4-how-its-made.mp3"></audio>

<div id="s4" class="scene clip" data-start="24" data-duration="8"
     style="opacity:0;">
  <div class="scene-bg" style="position:absolute;inset:0;background:var(--hero-gradient);"></div>
  <!-- step cards / CTA graphics here, cascade on her word onsets -->
</div>
```

GSAP — bubble pops in, graphics cascade on word onsets:
```javascript
tl.set("#s4", { autoAlpha: 1 }, 24);
tl.fromTo("#s4-pip-vid", { autoAlpha: 0, scale: 0.6 },
          { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)" }, 24);
// cards driven by wordTime(...) like tile-cascade
```

`data-hf-track="vo"` on the audio = the avatar voice carries the scene. PiP video
is `muted` (rule 2). Bubble is a separate element from `.scene` so it survives
shader transitions if anchored on `#main`.

## Pattern: product-morph (single clip, items swap in-hand)

For "promote any brand" beats where a product/outfit swaps mid-shot. A single
continuous Veo clip CAN morph seamlessly — but only if you avoid the two things
that make it hard-cut:

**Two rules (this is what fixed it on a real build):**
1. **Ingredient = the character master image ONLY.** Do NOT attach the product or
   outfit stills as ingredients — Veo treats each image as a keyframe and hard-cuts
   between them (the "cut-paste" look). Describe the products in words instead.
2. **Use plain "morphs IN HER HAND" phrasing**, numbered per sentence — not heavy
   VFX jargon ("golden particles", giant NO-CUT negatives), which also triggers cuts.

Proven ACTION block:
```
ACTION: one continuous take with two smooth magical morphs synced to speech.
- Sentence 1: holds an unbranded frosted serum bottle near her chest.
- Sentence 2: the serum bottle smoothly morphs IN HER HAND into a matte energy can.
- Sentence 3: the can dissolves away and her top smoothly transforms into a dress;
  keep her face and identity unchanged.
```
Veo is stochastic — if a take cuts, regenerate (same prompt, 2-3 tries). Only as a
last resort split into per-item 4s clips and stitch a `cross-warp-morph` in
HyperFrames.

## Shader transitions

Anchor the scene with `style="opacity:0;"` (NOT visibility:hidden).
Add transition entry:

```html
<shader-transition data-from="#s5" data-to="#s6"
                   data-shader="cinematic-zoom"
                   data-time="37.25" data-duration="0.5">
</shader-transition>

<shader-transition data-from="#s6" data-to="#s7"
                   data-shader="light-leak"
                   data-time="45.25" data-duration="0.5">
</shader-transition>
```

Available shaders: `cinematic-zoom`, `light-leak`, `cross-warp-morph`,
`chromatic-burst`. See `@hyperframes/shader-transitions` docs.

## Base styles

```css
:root {
  --bg: #fafaf7;
  --surface: #ffffff;
  --ink: #0a0a0d;
  --accent: oklch(0.5594 0.19 25.8625);
  --muted: #6c6a64;
  --font-display: "Inter", system-ui, sans-serif;
  --hero-gradient: linear-gradient(135deg, #fff5e6 0%, #ffe6e0 45%, #ffd4cc 100%);
}

* { box-sizing: border-box; margin: 0; padding: 0; }

#main {
  width: 1080px;
  height: 1920px;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-display);
  position: relative;
  overflow: hidden;
}

.scene {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  /* NO background here — covers avatar */
}

.caption-pill {
  background: rgba(10, 10, 13, 0.92);
  color: #ffffff;
  padding: 12px 24px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 2rem;
  letter-spacing: 0.02em;
  white-space: nowrap;
  display: inline-block;
}

.caption-pill.accent {
  background: var(--accent);
  color: var(--ink);
}

.tile {
  background: var(--surface);
  border-radius: 16px;
  padding: 20px;
  font-weight: 600;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
}
```
