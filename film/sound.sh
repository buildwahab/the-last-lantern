set -e
mkdir -p scratch
OPENBLAS_NUM_THREADS=1 python -u film/score.py
for stem in story walk creek;do ffmpeg -v error -y -i scratch/$stem.wav -b:a 160k public/$stem.mp3;done
