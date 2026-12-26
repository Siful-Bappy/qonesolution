#!/usr/bin/env bash
# Copies the shared kit (_kit) into every demo site folder as kit/, so each folder can be uploaded on its own.
set -e
cd "$(dirname "$0")"
for d in */; do
  d=${d%/}
  [ "$d" = "_kit" ] && continue
  [ -f "$d/index.html" ] || continue
  rm -rf "$d/kit" && cp -r _kit "$d/kit"
  echo "kit → $d/kit"
done
