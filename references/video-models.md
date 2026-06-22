# Video model facts (verified June 2026)

Keep this current. Re-verify before quoting limits to a user — model specs change.

## Gemini Omni (Google DeepMind) — DEFAULT for this skill, both branches
- Launched ~May 2026. Multimodal: text, image, audio, video in → video **with
  audio** out. Capability tags: T2VA (text→video+audio), I2VA (image→…),
  **R2VA (reference→…, i.e. ingredient/reference images)**, video editing, image gen.
- **Clip duration: variable 4 / 6 / 8 / 10s.** Pay per length generated. No 8s cap.
- Generates lip-synced speech/voice. SynthID-watermarked.
- **Via KIE.ai API** the model id is **`gemini-omni-video`**, with companion
  **`omni/audio`** (reusable voice) + **`omni/character`** (image+voice → one reusable
  avatar). One `characterId` on every clip locks identity AND voice — no per-clip drift.
- **Via Google Flow** (self-serve UI) it's the same model — paste prompts, generate 4–10s clips.

## Rule for this skill
- **KIE.ai branch (API, automated)** → **Gemini Omni** (`gemini-omni-video`) + Nano Banana 2 for
  images. Follow [kie-ai-api.md](kie-ai-api.md) exactly: build voice → character → one clip per scene
  at its native 4/6/8/10s length. 720p + no video input = cheapest. Never split dialogue or chain
  clips (that was the dead Veo workaround).
- **Self-serve branch (Flow UI)** → **Gemini Omni** at any 4–10s length, prompts pasted by the user.
- Both branches are the SAME model — so a Flow build and an API build are reproducible from the same
  prompts. (We proved this: `projects/adori-avatar-ugc` = Flow, `projects/omni-avatar-adori` = API,
  same script/prompts.)
- **Veo 3.1 is retired** for this skill — its 8s cap, broken Extend (fixed ~7s append), and per-clip
  voice drift are exactly what Omni's native durations + locked character fix. Don't reintroduce it.
- If the user names a different tool, ask its real clip-length limits and match them.

## Sources
- [Gemini Omni Flash model card — DeepMind](https://deepmind.google/models/model-cards/gemini-omni-flash/)
- [Gemini Omni Flash shipped — WaveSpeed](https://wavespeed.ai/blog/posts/gemini-omni-flash-shipped-what-actually-launched/)
- [Google's Gemini Omni — TechCrunch](https://techcrunch.com/2026/05/19/googles-gemini-omni-turns-images-audio-and-text-into-video-and-thats-just-the-start/)
- [How long are Veo 3 / Veo 3.1 videos — UlazAI](https://ulazai.com/how-long-veo3-videos/)
- [Veo 3.1 duration guide — glbgpt](https://www.glbgpt.com/hub/how-long-can-veo-3-1-videos-be/)
