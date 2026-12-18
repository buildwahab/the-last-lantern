#!/bin/bash
set -eo pipefail
bash film/compile.sh
bash film/render.sh 540 4020 2>scratch/centre.log
