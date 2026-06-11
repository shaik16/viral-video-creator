# Canonical project folder layout

Created by `workflows/00-bootstrap.md`. User's project ends up shaped like:

```
<cwd>/<video-slug>/
├── .env                          # API keys, gitignored
├── .env.example                  # copied from skill
├── .gitignore                    # copied from skill
├── README.md                     # what this video is, how to render
├── index.html                    # HyperFrames composition (written in Phase 8)
├── preview.html                  # HyperFrames preview wrapper
├── assets/
│   ├── avatar/
│   │   ├── references/           # 4 reference images for Ingredients-to-Video
│   │   │   ├── 01-portrait.jpg
│   │   │   ├── 02-wardrobe.jpg
│   │   │   ├── 03-setting.jpg
│   │   │   └── 04-style-board.jpg  (optional — see persona known failure modes)
│   │   ├── clips/                # generated mp4s drop here
│   │   │   ├── 01-hook.mp4
│   │   │   └── ...
│   │   └── gen.mjs               # KIE.ai gen script (KIE branch only)
│   ├── audio/
│   │   ├── *.mp3                 # extracted audio per clip
│   │   ├── *.words.json          # per-clip word timing
│   │   └── all-words.json        # merged timeline-absolute timing
│   ├── stock/                    # Pexels b-roll
│   │   ├── *.mp4
│   │   ├── *.jpg
│   │   └── attributions.md       # required Pexels photographer credits
│   └── product/                  # product screenshots if applicable
│       └── *.png
├── scripts/                      # generated helper scripts (transcribe, etc.)
│   ├── transcribe.mjs
│   └── render.sh
└── persona.md                    # symlink or copy of chosen persona file
```

Files marked optional only appear if that branch is taken.
