#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
for name in ask offer extension lights hold goodbye release visitor answer check kettle wheel burn train chair joke reply inside-{kettle,wheel,burn,joke,train,chair}; do
  ffmpeg -nostdin -loglevel error -y -i "source/dialogue/$name.wav" -af "highpass=f=130,lowpass=f=4800,acompressor=threshold=0.19:ratio=2:attack=20:release=140,volume=1.25" -codec:a libmp3lame -b:a 112k "site/media/$name.mp3"
done
