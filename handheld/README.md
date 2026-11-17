# The Gallery: R36S handheld edition

Builds the gallery game (`../gallery.html`) as a PortMaster-style port for the R36S (ArkOS).

- `src/shim.js`: a small in-memory DOM so the gallery code runs outside a browser
- `src/ui.js`: the handheld UI (640x480, controller-first) painted onto the screen canvas
- `src/title.js`: the title screen and launcher
- `build.py`: copies the gallery code and assets into `game/` with handheld patches
- `pack.py`: assembles `ports/AZALAH Gallery.sh` and `ports/azalah/` (Node 22 arm64, jsgamelauncher runtime, SDL2 built for glibc 2.28)
- `port/`: the launch script, entry point and install notes

Build: `python3 build.py <site> <out>/game`, then `python3 pack.py --arch arm64 --zip`.
Runtime: jsgamelauncher by Luis Montes (MIT), @napi-rs/canvas, @kmamal/sdl, SDL2 (zlib).
