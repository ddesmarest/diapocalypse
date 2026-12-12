#!/usr/bin/env bash
# Run a Diapocalypse command in Docker on a slide folder, writing into an output folder.
#   docker/diapocalypse.sh SLIDES_DIR OUT_DIR [COMMAND ARGS...]    (COMMAND defaults to build)
#   docker/diapocalypse.sh slides/my-talk out pdf notes            → out/pdf/my-talk-notes.pdf
# Build the image first: `just image`. DIAPOCALYPSE_IMAGE picks another image (default: diapocalypse).
# DELAY and KEYS are passed to `term`.
set -euo pipefail
(( $# >= 2 )) || { sed -n '2,6s/^# \{0,1\}//p' "$0" >&2; exit 2; }
SLIDES_DIR=$(cd "$1" && pwd) || { echo "error: slide folder not found: $1" >&2; exit 1; }
mkdir -p "$2"   # created by us, not by Docker as root
OUT_DIR=$(cd "$2" && pwd)
shift 2
TTY=(); [[ -t 0 && -t 1 ]] && TTY=(-it)
ENV=(-e "NAME=$(basename "$SLIDES_DIR")")
[[ -n "${DELAY:-}" ]] && ENV+=(-e "DELAY=$DELAY")
[[ -n "${KEYS:-}" ]] && ENV+=(-e "KEYS=$KEYS")
exec docker run --rm "${TTY[@]}" "${ENV[@]}" \
  -v "$SLIDES_DIR:/slides" -v "$OUT_DIR:/out" \
  "${DIAPOCALYPSE_IMAGE:-diapocalypse}" "$@"
