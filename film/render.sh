#!/bin/bash
set -eo pipefail
node film/stream.mjs "$1" "$2" | OMP_NUM_THREADS=${PAPER_THREADS:-4} ${PAPER_RASTER:-scratch/raster} | ffmpeg -nostdin -loglevel error -y -f rawvideo -s 1920x1080 -pix_fmt rgb24 -r 60 -i - -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -an -c:v libx264 -threads 3 -preset veryfast -crf 16 -maxrate 32M -bufsize 52M -g 60 -bf 2 "scratch/$1.mp4"
