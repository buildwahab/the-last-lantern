set -e
mkdir -p scratch
for image in frontispiece title end;do convert public/$image.png -depth 8 RGB:scratch/$image.raw; done
convert public/washi.png -depth 8 gray:scratch/grain.raw
convert public/shade.png -depth 8 gray:scratch/shade.raw
g++ -Ofast -march=native -std=c++17 -fopenmp film/raster.cpp -o scratch/raster
