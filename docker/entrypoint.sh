#!/usr/bin/env bash
# Diapocalypse container entrypoint.
#   /slides  the slide folder (read-write for `term`); the bundled demo when not mounted
#   /out     the output folder: /out/<NAME>/ (deck), /out/pdf/ (PDFs), /out/shots/ (screenshots)
# Files are written as the owner of /out (or of /slides), never as root, unless that owner is root.
set -euo pipefail

usage() {
  cat <<'USAGE'
usage: docker run --rm -v SLIDES_DIR:/slides -v OUT_DIR:/out [-e NAME=my-talk] diapocalypse COMMAND

  build                       build the deck into /out/<NAME>/ (default command)
  watch                       rebuild on every change in /slides
  pdf [notes]                 build, then export /out/pdf/<NAME>[-notes].pdf
  all                         build, then export both PDFs
  shot N [screen|desk|room]   build, then screenshot slide N into /out/shots/
  scene NAME [screen|desk|room]  build, then screenshot a 3D set into /out/shots/
  check                       build, then report the slides whose content had to shrink
  term NAME COLS ROWS CMD...  capture CMD (run in the container) into /slides/assets/NAME.ans
                              (-e DELAY=seconds, -e KEYS="tmux key names")
  help                        this help
Any other command (e.g. bash) is run as is.
NAME (default: deck) names the output; it must use letters, digits, '.', '_' or '-'.
USAGE
}

# Drop root: re-run as the owner of the output folder, so the files written there are the user's.
if [[ $(id -u) == 0 ]]; then
  if [[ -d /out ]]; then ref=/out; elif [[ -d /slides ]]; then ref=/slides; else ref=; fi
  if [[ -n "$ref" ]]; then
    uid=$(stat -c %u "$ref"); gid=$(stat -c %g "$ref")
    if [[ $uid != 0 ]]; then
      exec setpriv --reuid="$uid" --regid="$gid" --clear-groups -- "$0" "$@"
    fi
    # Root-owned: a rootless Docker or Podman (root is the host user), or a folder that Docker created.
    [[ -n "${DIAPOCALYPSE_QUIET:-}" ]] || echo "note: $ref is owned by root in the container, files will be written as root." \
      "If that is not what you want, create the folder yourself before 'docker run' (mkdir -p), or pass --user \"\$(id -u):\$(id -g)\"." >&2
  fi
fi
export HOME=/tmp

if [[ -d /slides ]]; then export SLIDES=/slides; else export SLIDES=demo; fi
export NAME=${NAME:-deck}
[[ "$NAME" =~ ^[A-Za-z0-9._-]+$ && "$NAME" != . && "$NAME" != .. && "$NAME" != pdf && "$NAME" != shots ]] \
  || { echo "error: NAME must use letters, digits, '.', '_' or '-' (and not be pdf or shots): '$NAME'" >&2; exit 2; }
if [[ -d /out ]]; then export DIST=/out/$NAME; fi   # else the image's /app/dist/<NAME>
OUT=$(dirname "${DIST:-/app/dist/$NAME}")
cd /app/web

build() { node build.mjs; }

cmd=${1:-build}; (( $# )) && shift
case "$cmd" in
  build) build ;;
  watch) exec node build.mjs --watch ;;
  pdf)   build; ./shot.sh pdf "$@" ;;
  all)   build; ./shot.sh pdf; ./shot.sh pdf notes ;;
  shot)
    slide=${1:?usage: shot N [screen|desk|room]}; shot=${2:-screen}
    build; mkdir -p "$OUT/shots"
    ./shot.sh "$slide" "$shot" "$OUT/shots/s$(printf %02d "$slide")-$shot.png" ;;
  scene)
    name=${1:?usage: scene NAME [screen|desk|room]}; shot=${2:-room}
    build; mkdir -p "$OUT/shots"
    ./shot.sh scene "$name" "$shot" "$OUT/shots/scene-$name-$shot.png" ;;
  check) build; ./shot.sh check ;;
  term)  exec ./term.sh "$@" ;;
  help|-h|--help) usage ;;
  *) exec "$cmd" "$@" ;;
esac
