#!/usr/bin/env bash
# Screenshot the built deck with headless Chrome (software WebGL).
#   ./shot.sh SLIDE [SHOT] [OUT.png]    SHOT = screen | desk | room (default: screen)
#   ./shot.sh check                     print the content-fit report of every slide
#   ./shot.sh scene NAME [SHOT] [OUT]   screenshot a scene in the viewer (scenes.html), SHOT default room
#   ./shot.sh pdf [notes]               export the deck to pdf/*.pdf (print.html), optionally with notes
set -euo pipefail
cd "$(dirname "$0")"
CHROME=${CHROME:-$(command -v google-chrome || command -v chromium || command -v chromium-browser)}
SIZE=${SIZE:-1600,900}
FLAGS=(--headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars
       --window-size="$SIZE" --virtual-time-budget=5000)
URL="file://$PWD/dist/index.html"
if [[ "${1:-}" == "check" ]]; then
  "$CHROME" "${FLAGS[@]}" --dump-dom "$URL#check" 2>/dev/null \
    | sed -n '/<pre id="check"/,/<\/pre>/p' | sed -e 's/<[^>]*>//g'
  exit
fi
if [[ "${1:-}" == "pdf" ]]; then
  MODE=${2:-}
  [[ -z "$MODE" || "$MODE" == "notes" ]] || { echo "usage: shot.sh pdf [notes]" >&2; exit 2; }
  mkdir -p pdf
  OUT=pdf/${SLIDES:-deck}${MODE:+-$MODE}.pdf
  "$CHROME" --headless=new --no-pdf-header-footer --virtual-time-budget=15000 \
    --print-to-pdf="$OUT" "file://$PWD/dist/print.html${MODE:+#$MODE}" 2>/dev/null >/dev/null
  echo "web/$OUT"
  exit
fi
if [[ "${1:-}" == "scene" ]]; then
  NAME=${2:?scene name}
  SHOT=${3:-room}
  mkdir -p shots
  OUT=${4:-shots/scene-$NAME-$SHOT.png}
  "$CHROME" "${FLAGS[@]}" --screenshot="$OUT" "file://$PWD/dist/scenes.html#scene=$NAME&shot=$SHOT&s=${S:-8}${EXTRA:-}" 2>/dev/null >/dev/null
  echo "$OUT"
  exit
fi
SLIDE=${1:?slide number}
SHOT=${2:-screen}
mkdir -p shots
OUT=${3:-shots/s$(printf %02d "$SLIDE")-$SHOT.png}
"$CHROME" "${FLAGS[@]}" --screenshot="$OUT" "$URL#s=$SLIDE&shot=$SHOT" 2>/dev/null >/dev/null
echo "$OUT"
