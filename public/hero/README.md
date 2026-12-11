# Hero background video

Drop rendered clips here and the homepage hero picks them up automatically at build time:

| File | Used when | 
|---|---|
| `hero-light.mp4` | light theme (default) |
| `hero-dark.mp4`  | dark theme |
| `hero-light.jpg` / `hero-dark.jpg` | optional poster frames (first frame, shown while loading) |

Specs: 16:9, 3840x2160 (or 1920x1080 for lighter pages), H.264 `-movflags +faststart`,
seamless 8-12 s loop, no audio, ideally < 10 MB. Keep the left ~45% calm — the headline sits there.
Missing files fall back to the built-in shader background.
