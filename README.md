# The Last Lantern · Winter Light Edition

This standalone edition of the Paper Valley folktale keeps the original text, timing, voices, musical score, sound effects and frontispiece. All the code and assets required for the interactive edition are included.

[Open the interactive edition](https://lantern-winter-light.courteouswisteria16.chatgpt.site/) · [Films and downloads](https://lantern-winter-light.courteouswisteria16.chatgpt.site/cinema/)

## Read and explore

Use Node.js 22.12 or newer, npm and a WebGL 2 browser. Run these commands in the extracted project directory.

    npm ci
    npm run dev -- --port 5182

Open the localhost address printed by Vite. Use **Bring Story to Life** for the 78-second guided performance. The audio clock drives the camera, characters, caption cues, folding and village lights. The playback bar includes pause, five-second rewind, seek, captions and Explore. Move the pointer or tap the picture to bring the controls back.

Choose **Explore freely** from the opening page or **Explore** during playback. Drag to look, use WASD to walk or use the arrow keys to move forward, back and turn. On touchscreens, drag the circle to walk. Cross the red bridge to reach the opposite bank. Use the star button to change the light. Resume story returns to the saved line. Back to book folds the world away.

## Build and test

    npm test
    npm run build
    npm run preview

The build is a static website in dist. Serve it from the origin root. The browser loads the artwork, voices, sound, geometry and fonts locally. The two movie exports are separate downloads. For an offline copy of the optional film player, put Winter-Light-Story.mp4 and Winter-Light-Showcase.mp4 in public before building. Copy the downloaded Winter-Light-Source.zip to dist after building to offer the same archive on your own site.

For browser regression tests run the development server on port 5182, then run these commands from another terminal on Linux with Chromium installed.

    mkdir -p scratch
    node film/test.mjs
    node film/check.mjs 0 8 38 48 63 78

Set CHROMIUM to the browser executable if needed. The frame inspection query is only enabled in development.

## How it works

* src/book.js builds the cloth, exposed page layers, curved leaves, spine and ribbon. The pages bend around the gutter as the mountain pleats emerge.
* src/inlays.js traces the cut lines in frontispiece coordinates and folds the printed panels in alternating pairs. Each panel carries texture coordinates packed into the same four bytes used for colored stock. Mina, her scarf and the lantern share a common fold spacing.
* src/cutwork.js forms the foil moon, treetop fans, stacked snow, berries, paper stone lanterns and architectural trim. The thin exposed edges and snow layers move with their parent pieces.
* src/mesh.js builds a shared stream of faceted triangles. Child transforms inherit the current hinge frame. src/world.js contains the village, mountains, railway, river, pagoda, bridges and folding mechanisms.
* src/cast.js articulates Mina, the train driver and the star. src/direction.js controls the camera curves, unfolding, character paths and lantern position. The guide is deterministic when seeking in either direction.
* src/render.js and src/shaders.js implement the real-time Three.js view, lighting, paper pigment, depth shadows, ambient occlusion, lantern glow and selective focus. The continuous vertex buffer keeps stationary sheets on the GPU, while the animated section changes on each frame. The vertex shader moves the tree crowns and their shadows. On slower devices the renderer adjusts its resolution during motion and restores quality at rest.
* src/main.js and src/walk.js implement the book controls, audio, dialogue, exploration, bridge height and collision bounds.
* The frontispiece was made with generative image tools. The page ornament and lettering come from film/print.py. The 3D scenes are procedural. The English voice performances are synthesized with Kokoro v1.0. The score and sound effects are original procedural compositions. Font and Three.js license files are in public/licenses.

## Rebuild the films

The movie renderer reads the actual animated Three.js triangle positions and camera for each frame. A CPU rasterizer with two coverage samples per pixel handles the film lighting and depth effects independently of monitor resolution. Both films are 1920 × 1080 at 60 fps. The long film contains 4,680 frames and the short film contains 1,800. The short uses seven cuts and a dedicated 30-second soundtrack.

On Linux use Bash, Python 3 with NumPy and SciPy, ImageMagick 6, g++ with OpenMP and FFmpeg with libx264. Run from the project root after npm ci. Use a machine with adequate storage and allow time for the offline render.

    bash film/sound.sh
    bash film/compile.sh
    bash film/render.sh 0 4680
    bash film/finish.sh

After rendering, the command bash film/release.sh packages the source and both web films with the static site in dist. Run python film/check-exports.py dist to verify every frame timestamp, decode the audio and video and test the ZIP and file links.

The two high-bitrate masters and two web copies are written to exports. The intermediate render is scratch/0.mp4. To render just one inspection frame after compiling, run bash film/frames.sh 2916 2917 1 0 lamp and open scratch/lamp00.jpg.

The supplied dialogue WAVs in film/dialogue let you reproduce the mix directly. To replace those performances, install kokoro-onnx 0.6.1 with ONNX Runtime, provide the Kokoro v1.0 ONNX model and voice bank as scratch/kokoro.onnx and scratch/voices.bin, and run python film/voice.py before the sound step. This overwrites the individual takes. Check cue spacing in film/score.py after any change to line lengths. The models are optional and excluded from the archive.
