# Video model facts (verified June 2026)

Keep this current. Re-verify before quoting limits to a user — model specs change.

## Gemini Omni Flash (Google DeepMind) — DEFAULT for this skill
- Launched ~May 2026. Multimodal: text, image, audio, video in → video **with
  audio** out. Capability tags: T2VA (text→video+audio), I2VA (image→…),
  **R2VA (reference→…, i.e. ingredient/reference images)**, video editing, image gen.
- **Clip duration: variable 4–10s.** 10s is a current deployment cap, not a hard
  model limit. Pay per length generated.
- Generates lip-synced speech/voice. SynthID-watermarked.
- This is the model that supports our 4/6/8/10s variable clips. Use it.

## Veo 3.1 (Google) — NOT our default; know its limits
- Per-generation clip: **4 / 6 / 8s; 8s max base.** No single-shot 10s.
- Longer only via "Extend" (chained ~7s increments, up to ~148s).
- If a plan needs a 10s clip, that's Omni Flash, never Veo 3.1.

## Rule for this skill
Author avatar clips for **Gemini Omni Flash** at any 4–10s length. Never write
"Veo 3.1, 10s" — impossible. If the user names a different tool, ask its real
clip-length limits and match them.

## Sources
- [Gemini Omni Flash model card — DeepMind](https://deepmind.google/models/model-cards/gemini-omni-flash/)
- [Gemini Omni Flash shipped — WaveSpeed](https://wavespeed.ai/blog/posts/gemini-omni-flash-shipped-what-actually-launched/)
- [Google's Gemini Omni — TechCrunch](https://techcrunch.com/2026/05/19/googles-gemini-omni-turns-images-audio-and-text-into-video-and-thats-just-the-start/)
- [How long are Veo 3 / Veo 3.1 videos — UlazAI](https://ulazai.com/how-long-veo3-videos/)
- [Veo 3.1 duration guide — glbgpt](https://www.glbgpt.com/hub/how-long-can-veo-3-1-videos-be/)
