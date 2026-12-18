#!/usr/bin/env bash
set -euo pipefail
npm test
npm run build
mkdir -p exports scratch
zip -q -r -FS exports/Winter-Light-Source.zip .gitignore README.md index.html package.json package-lock.json vite.config.js public src film -x 'public/*.mp4' 'public/*.zip' '*/__pycache__/*'
unzip -tq exports/Winter-Light-Source.zip
cp exports/{Winter-Light-Source.zip,Winter-Light-Showcase.mp4,Winter-Light-Story.mp4} dist/
