set -eo pipefail
node film/stream.mjs "$1" "$2" "$3" | OMP_NUM_THREADS=4 scratch/raster | ffmpeg -v error -y -f rawvideo -s 1920x1080 -pix_fmt rgb24 -r 60 -i - -threads 2 -q:v 2 -start_number "$4" "scratch/$5%02d.jpg"
