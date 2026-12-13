#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p tmp
python3 source/mix.py
for f in source/dialogue/{phone,phone2,i1,i2,i3,i4,i5}.wav tmp/{call1,call2,ring,both}.wav; do
  ffmpeg -loglevel error -y -i "$f" -af "highpass=f=120,lowpass=f=6400" -b:a 144k "site/media/$(basename "$f" .wav).mp3"
done
# The edit uses discrete cuts on a 24 fps timeline. Each PNG stays intact.
cat > tmp/cuts.txt <<'EDIT'
home 0
door 3.58
clerk 6.58
report 10.87
door 15.16
turn 17.21
floor 18.53
waiting 24.2
home 29.1
clerk 30.2
report 31.6
turn 32.57
floor 33.55
door 35.16
waiting 38.84
END 42
EDIT
awk 'NR>1 {print "file \047../site/art/"prev".png\047";print "option framerate 24"; print "duration " $2-start} {if ($1=="END") {print "file \047../site/art/"prev".png\047";print "option framerate 24"}; prev=$1;start=$2}' tmp/cuts.txt > tmp/stills.ffconcat
ffmpeg -y -v error -f concat -safe 0 -i tmp/stills.ffconcat -i tmp/mix.wav -vf 'fps=24,pad=1672:942:0:0:black,format=yuv420p,fade=in:0:9,fade=out:972:32' -c:v libx264 -threads 5 -preset veryfast -crf 16 -c:a aac -ar 48000 -b:a 196k -t 42 -movflags faststart site/media/errand.mp4
ffprobe -v error -show_entries stream=codec_name,duration,width,height,channels site/media/errand.mp4
