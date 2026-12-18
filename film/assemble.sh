#!/bin/bash
set -eo pipefail
# Concatenate at cuts between adjacent, independently keyed frames.
printf 'file opening.mp4\nfile 540.mp4\nfile 4020.mp4\n' > scratch/pieces.txt
ffmpeg -v error -nostdin -y -f concat -safe 0 -i scratch/pieces.txt -c:v copy -an scratch/0.mp4
ffprobe -v error -show_entries stream=width,height,nb_frames,duration,avg_frame_rate -of compact scratch/0.mp4
