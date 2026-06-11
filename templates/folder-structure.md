# Folder structure reference

Same as `bootstrap/folder-tree.md` but annotated for what gets written
when in the workflow.

```
<project>/
├── .env                          # Phase 0 (user fills in editor)
├── .env.example                  # Phase 0
├── .gitignore                    # Phase 0
├── .video-config.json            # Phase 0 + Phase 1 (skill-managed)
├── README.md                     # Phase 9 (after render)
├── script.yaml                   # Phase 2
├── scenes.yaml                   # Phase 3
├── ASSETS.md                     # Phase 4
├── FLOW-PROMPTS.md               # Phase 5 (Flow branch only)
├── index.html                    # Phase 8
├── preview.html                  # Phase 8
├── <slug>-final.mp4              # Phase 9
├── assets/
│   ├── avatar/
│   │   ├── references/           # USER drops (Phase 5 prep)
│   │   │   ├── 01-portrait.jpg
│   │   │   ├── 02-wardrobe.jpg
│   │   │   ├── 03-setting.jpg
│   │   │   └── 04-style-board.jpg
│   │   ├── clips/                # USER drops (Flow) or generated (KIE.ai)
│   │   │   └── *.mp4
│   │   └── gen.mjs               # Phase 5 (KIE.ai branch only)
│   ├── audio/                    # Phase 7
│   │   ├── *.mp3
│   │   ├── *.words.json
│   │   └── all-words.json
│   ├── stock/                    # Phase 6 + attributions
│   │   ├── *.mp4
│   │   └── attributions.md
│   └── product/                  # USER drops (Phase 1 or 4)
│       └── *.png
└── scripts/                      # Phase 5/6/7
    ├── stock-search.mjs
    ├── transcribe.mjs
    └── tts.mjs
```
