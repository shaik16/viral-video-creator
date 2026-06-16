#!/usr/bin/env node
// Static analysis for HyperFrames composition. Catches the 9 known silent-bug
// patterns that lint won't catch. Run BEFORE preview/render.
//
// Usage: node verify-composition.mjs <path-to-index.html>
// Exits 1 with diagnostic if any rule fails.

import fs from 'node:fs/promises';
import path from 'node:path';

const file = process.argv[2];
if (!file) {
  console.error('Usage: verify-composition.mjs <index.html>');
  process.exit(2);
}

const html = await fs.readFile(file, 'utf8');
const issues = [];
const ok = [];

// ──────────────────────────────────────────────────────────────────
// Rule 1: IIFE runtime, not ES module imports
// ──────────────────────────────────────────────────────────────────
if (/import\s+\{[^}]*\}\s+from\s+['"]@hyperframes/.test(html)) {
  issues.push({
    rule: 'iife-runtime',
    severity: 'ERROR',
    msg: 'Uses ES module imports of @hyperframes (e.g. `import { initHyperFrames } from "@hyperframes/core"`). These fail in browser without a bundler.',
    fix: 'Replace with <script src="https://cdn.jsdelivr.net/npm/@hyperframes/core/dist/hyperframe.runtime.iife.js"></script>',
  });
} else if (/hyperframe\.runtime\.iife\.js/.test(html)) {
  ok.push('IIFE runtime loaded');
}

// ──────────────────────────────────────────────────────────────────
// Rule 2: Every <video> has a sibling <audio data-hf-track="vo">
// ──────────────────────────────────────────────────────────────────
const videoMatches = [...html.matchAll(/<video\b[^>]*data-start="([^"]+)"[^>]*>/g)];
// Match <audio> tags that include data-hf-track="vo" in any attribute order,
// then extract data-start from each tag separately.
const audioTags = [...html.matchAll(/<audio\b[^>]*>/g)].map(m => m[0])
  .filter(t => /data-hf-track="vo"/.test(t));
const audioStarts = new Set(
  audioTags.map(t => {
    const m = t.match(/data-start="([^"]+)"/);
    return m ? +m[1] : null;
  }).filter(x => x !== null)
);

for (const m of videoMatches) {
  const start = +m[1];
  if (!audioStarts.has(start)) {
    issues.push({
      rule: 'audio-sidecar',
      severity: 'ERROR',
      msg: `<video> at data-start="${start}" has no sibling <audio data-hf-track="vo" data-start="${start}">. The video will play silently.`,
      fix: `Add <audio src="./assets/audio/<name>.mp3" data-start="${start}" data-duration="..." data-hf-track="vo"></audio>`,
    });
  }
}
if (videoMatches.length && videoMatches.every(m => audioStarts.has(+m[1]))) {
  ok.push(`All ${videoMatches.length} videos have matching audio sidecars`);
}

// ──────────────────────────────────────────────────────────────────
// Rule 3: Every scene div has class="scene clip" + data-start + data-duration
// ──────────────────────────────────────────────────────────────────
const sceneIds = [...html.matchAll(/<div[^>]*id="(s\d+)"[^>]*>/g)].map(m => m[1]);
for (const id of sceneIds) {
  const re = new RegExp(`<div[^>]*id="${id}"[^>]*>`, 'g');
  const m = re.exec(html);
  if (!m) continue;
  const tag = m[0];
  if (!/class="[^"]*\bclip\b[^"]*"/.test(tag)) {
    issues.push({
      rule: 'scene-clip-class',
      severity: 'ERROR',
      msg: `Scene #${id} is missing class="clip". Runtime cannot time it; it will stack visible the whole video.`,
      fix: `Add class="scene clip" to the scene div.`,
    });
  }
  if (!/data-start="/.test(tag)) {
    issues.push({
      rule: 'scene-data-start',
      severity: 'ERROR',
      msg: `Scene #${id} is missing data-start.`,
      fix: `Add data-start="<seconds>" to the scene div.`,
    });
  }
  if (!/data-duration="/.test(tag)) {
    issues.push({
      rule: 'scene-data-duration',
      severity: 'ERROR',
      msg: `Scene #${id} is missing data-duration.`,
      fix: `Add data-duration="<seconds>" to the scene div.`,
    });
  }
}
if (sceneIds.length && !issues.some(i => i.rule.startsWith('scene-'))) {
  ok.push(`All ${sceneIds.length} scenes correctly classed and timed`);
}

// ──────────────────────────────────────────────────────────────────
// Rule 4: Pill centering — no `transform: translateX(-50%)` on .pill itself
// ──────────────────────────────────────────────────────────────────
const pillCssMatch = html.match(/\.pill\s*\{([^}]*)\}/);
if (pillCssMatch && /transform\s*:\s*translate/.test(pillCssMatch[1])) {
  issues.push({
    rule: 'pill-transform',
    severity: 'ERROR',
    msg: '.pill CSS has transform: translate(...). GSAP scale/rotate will clobber this and break centering.',
    fix: 'Move transform: translateX(-50%) to a .pill-wrap parent. Animate the inner .pill instead.',
  });
} else if (/\.pill-wrap/.test(html)) {
  ok.push('Pill centering uses wrapper pattern');
}

// ──────────────────────────────────────────────────────────────────
// Rule 5: Timeline registration on window.__timelines["main"]
// ──────────────────────────────────────────────────────────────────
if (!/window\.__timelines\s*\[\s*["']main["']\s*\]\s*=/.test(html) &&
    !/window\.__timelines\s*=\s*\{[^}]*main\s*:/.test(html)) {
  issues.push({
    rule: 'timeline-registration',
    severity: 'ERROR',
    msg: 'No `window.__timelines["main"] = tl` registration found. Runtime cannot discover the timeline.',
    fix: 'Add `window.__timelines = window.__timelines || {};` then `window.__timelines["main"] = tl;` after creating the timeline.',
  });
} else {
  ok.push('Timeline registered on window.__timelines["main"]');
}

// ──────────────────────────────────────────────────────────────────
// Rule 6: Root has all required attrs
// ──────────────────────────────────────────────────────────────────
const rootMatch = html.match(/<(div|main)[^>]*id="main"[^>]*>/);
if (rootMatch) {
  const tag = rootMatch[0];
  const required = ['data-composition-id', 'data-width', 'data-height', 'data-start', 'data-duration'];
  for (const attr of required) {
    if (!new RegExp(`${attr}="`).test(tag)) {
      issues.push({
        rule: 'root-attr',
        severity: 'ERROR',
        msg: `Root #main is missing required attribute ${attr}.`,
        fix: `Add ${attr}="..." to the root element.`,
      });
    }
  }
  if (required.every(a => new RegExp(`${a}="`).test(tag))) {
    ok.push('Root composition has all required attributes');
  }
}

// ──────────────────────────────────────────────────────────────────
// Rule 7: Shader anchors use opacity:0 not visibility:hidden
// ──────────────────────────────────────────────────────────────────
const shaderTargets = [...html.matchAll(/<shader-transition[^>]*data-to="#(\w+)"/g)].map(m => m[1]);
for (const id of shaderTargets) {
  const re = new RegExp(`<div[^>]*id="${id}"[^>]*>`, 'g');
  const m = re.exec(html);
  if (!m) continue;
  if (/visibility:\s*hidden/.test(m[0])) {
    issues.push({
      rule: 'shader-anchor-style',
      severity: 'ERROR',
      msg: `Scene #${id} is a shader transition target but uses visibility:hidden. Shader cannot blend transparent elements.`,
      fix: `Change to style="opacity:0;" — and toggle via tl.set("#${id}", { opacity: 1 }, time).`,
    });
  }
}
if (shaderTargets.length && !issues.some(i => i.rule === 'shader-anchor-style')) {
  ok.push(`Shader anchor scenes (${shaderTargets.join(', ')}) use correct opacity:0 style`);
}

// ──────────────────────────────────────────────────────────────────
// Rule 8: Infinite repeats (repeat:-1)
// ──────────────────────────────────────────────────────────────────
const infiniteRepeats = [...html.matchAll(/repeat\s*:\s*-1/g)];
if (infiniteRepeats.length) {
  issues.push({
    rule: 'infinite-repeat',
    severity: 'ERROR',
    msg: `Found ${infiniteRepeats.length} GSAP tween(s) with repeat: -1. Infinite repeats break deterministic capture.`,
    fix: `Replace with finite count: repeat: Math.floor(remainingDuration / cycleDuration) - 1`,
  });
} else {
  ok.push('No infinite GSAP repeats');
}

// ──────────────────────────────────────────────────────────────────
// Rule 9: Every <video> and <audio> has data-track-index
// (render tolerates missing track-index, but the <hyperframes-player>
//  web component used by preview.html plays every audio from t=0 at once
//  → overlapping "mumbling" in every clip. ALWAYS set it.)
// ──────────────────────────────────────────────────────────────────
const mediaTags = [...html.matchAll(/<(video|audio)\b[^>]*>/g)].map(m => m[0]);
const missingTrack = mediaTags.filter(t => !/data-track-index="/.test(t));
if (missingTrack.length) {
  for (const t of missingTrack) {
    const idm = t.match(/id="([^"]+)"/);
    issues.push({
      rule: 'media-track-index',
      severity: 'ERROR',
      msg: `<${t.startsWith('<video') ? 'video' : 'audio'}>${idm ? ' #' + idm[1] : ''} has no data-track-index. The hyperframes-player (preview.html) cannot schedule it and will play all audio from t=0 simultaneously (overlap in every clip). Render hides this; preview does not.`,
      fix: `Add data-track-index to every media element — e.g. videos on track 1, audios on track 2 (scenes keep track 0). Same-track clips must not overlap in time.`,
    });
  }
} else if (mediaTags.length) {
  ok.push(`All ${mediaTags.length} media elements have data-track-index`);
}

// ──────────────────────────────────────────────────────────────────
// Report
// ──────────────────────────────────────────────────────────────────
console.log(`\n=== Composition verify: ${path.basename(file)} ===\n`);
for (const o of ok) console.log(`  ✓ ${o}`);
if (issues.length) {
  console.log('');
  for (const i of issues) {
    console.log(`  ✗ [${i.rule}] ${i.msg}`);
    console.log(`      Fix: ${i.fix}`);
  }
  console.log(`\n${issues.length} issue(s) — fix before preview/render.\n`);
  process.exit(1);
}
console.log(`\nAll 9 silent-bug rules pass. Safe to preview/render.\n`);
