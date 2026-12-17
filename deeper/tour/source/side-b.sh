#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
"${PYTHON:-python3}" source/side-b.py
ffmpeg -nostdin -loglevel error -y -i tmp/side-b.wav -b:a 160k site/media/side-b.mp3
