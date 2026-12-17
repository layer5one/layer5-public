#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p site/scenes
for f in site/art/{hall,lobby,atrium,cavern,reverse,tower,cell,research,development,waiting}.png;do
  ffmpeg -nostdin -loglevel error -y -i "$f" -c:v libwebp -quality 88 -compression_level 5 "site/scenes/$(basename "$f" .png).webp"
done
