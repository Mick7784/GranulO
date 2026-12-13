#!/usr/bin/env bash
# Run from the checkout root. Only two images leave the ephemeral container.
set -euo pipefail
profile=${1:?profil attendu}
output=${2:?nouveau dossier attendu}
mkdir "$output"
image=ghcr.io/esphome/esphome@sha256:472f08a866af92c790794c9d26781cbe2957cf45e614e9509e811ea0048fadfa # 2026.11.3 linux/amd64
# Aucun montage du dépôt, de .git, des secrets locaux ou des caches de compilation.
git archive --format=tar HEAD -- ci/build.py ci/distribution.py tests/firmware.py \
  installer.py autonome.yaml pellet-level.yaml commun.yaml pellet.js components/granulo_web |
docker run --rm -i --platform linux/amd64 --entrypoint bash \
  -v "$(realpath "$output"):/out" \
  -e PYTHONHASHSEED=0 -e TZ=UTC -e SOURCE_DATE_EPOCH="$(git show -s --format=%ct HEAD)" \
  "$image" -euc '
    mkdir /src
    tar -xf - -C /src
    python /src/ci/build.py "$1" /tmp/granulo
    cd /tmp/granulo/build/granulo/build
    cp firmware.factory.bin firmware.ota.bin /out/
  ' bash "$profile"
