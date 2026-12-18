#!/usr/bin/env bash
set -euo pipefail
mkdir -p exports
input=scratch/0.mp4
test "$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 "$input")" = 4680
cut="select='between(n,0,449)+between(n,720,869)+between(n,1500,1679)+between(n,2040,2279)+between(n,2760,2939)+between(n,3300,3479)+between(n,4230,4649)',setpts=N/(60*TB)"
video=(-pix_fmt yuv420p -c:v libx264 -r 60 -threads 3 -preset veryfast -g 120 -movflags +faststart -c:a aac -ar 48000)
# Resolve the two edits from the same decoded frames. Never resample in time or scale the frames.
ffmpeg -loglevel error -nostdin -y -threads 3 -i "$input" -i scratch/story.wav -i scratch/showcase.wav \
 -filter_complex "[0:v]split[story][take];[take]${cut},split[trailer][master]" \
 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 224k -movflags +faststart exports/Narrated-master.mp4 \
 -map '[story]' -map 1:a "${video[@]}" -b:v 2220k -maxrate 2350k -bufsize 4100k -b:a 160k exports/Winter-Light-Story.mp4 \
 -map '[trailer]' -map 2:a "${video[@]}" -b:v 5530k -maxrate 5820k -bufsize 8M -b:a 192k exports/Winter-Light-Showcase.mp4 \
 -map '[master]' -map 2:a "${video[@]}" -crf 16 -b:a 224k exports/Showcase-master.mp4
for f in exports/*.mp4;do
 echo "$f"
 ffprobe -v error -show_entries stream=width,height,avg_frame_rate,nb_frames,duration,sample_rate:format=size,duration -of compact "$f"
done
