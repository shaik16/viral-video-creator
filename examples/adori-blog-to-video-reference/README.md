# Reference: Adori Blog to Video (working, verified)

49s 1080×1920 composition. 8 scenes. Light theme. Maya persona host.
Real product walkthrough with avatar PiP + glass cards + word-driven captions.

**This is the source of truth for Phase 8 composition patterns.** Read it
before writing any new HyperFrames composition. It demonstrates every
non-negotiable rule from `references/hyperframes-cheatsheet.md`:

| Rule | Where to find it |
|------|------------------|
| IIFE runtime via `<script src>` | Lines 6-8 |
| Audio sidecar per video | Lines 237-258 (media block) |
| `class="scene clip"` + data-start/duration | All scene divs |
| `style="visibility:hidden"` non-anchor scenes | s2, s3, s4, s5, s6, s7 |
| `style="opacity:0"` shader anchor | s8 |
| `.pill-wrap` centering wrapper | All centered pills |
| `.pill` inner element (GSAP animates this) | All pill elements |
| `class="full-video"` / `class="pip-video"` | All video elements |
| Hard-kill exits at scene boundaries | s2 ring shockwaves |
| Finite repeat counts | s8 sparkles |
| Timeline registration on `window.__timelines["main"]` | End of script |

## Patterns covered

- **s1 hook** — face full-frame + 2 word-driven caption pills
- **s2 brand reveal** — silent, 3 ring shockwaves + logo bounce
- **s3 face promo** — face full-frame + 3 sequential brand pills + radial glow
- **s4/s5 face-PiP form walkthrough** — PiP avatar + cycling glass product cards + rotating keyword pills
- **s6 processing** — PiP avatar + vertical pipeline animation (steps light up on word onsets)
- **s7 face-PiP editor hero** — PiP + 5 screenshots cycle + action burst stack + outline sticker
- **s8 CTA shader anchor** — light-leak transition in + brand glow pulse + 3-tier pill stack + sparkles

## What NOT to copy

- Specific brand colors / Maya persona — those swap per video
- 49s duration + 8-scene structure — adjust per video length
- Exact word timings (`tl.set("#x", { autoAlpha: 1 }, 4.40)`) — those come from real transcription

## Verify before render

```bash
cd <project>
npx hyperframes lint        # 0 errors required
node <skill>/scripts/verify-composition.mjs index.html
npx hyperframes preview     # scrub, verify audio + overlays + animations
```
