#!/usr/bin/env bash
set -euo pipefail
# Some base images ship a Yarn apt source whose key has expired, which breaks apt-get update.
sudo rm -f /etc/apt/sources.list.d/yarn.list
sudo apt-get update -qq
sudo apt-get install -y -qq openjdk-17-jdk-headless r-base-core r-cran-dplyr r-cran-tidyr r-cran-ggplot2 r-cran-shiny
pip install -q -r workspace/requirements.txt
python workspace/job/make_data.py
echo "Ready. Read workspace/README.md"
