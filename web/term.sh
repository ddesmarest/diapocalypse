#!/usr/bin/env bash
# Capture a terminal program as text with its ANSI colors, for `:::terminal assets/NAME.ans`.
#   ./term.sh NAME COLS ROWS [--] CMD...      → <slide folder>/assets/NAME.ans
# SLIDES picks the slide folder as in build.mjs: a folder of slides/ (bare name, default demo) or a
# path to any folder, read from SLIDES_CWD (default: the current directory).
# DELAY (seconds, default 2) is how long CMD gets to draw before the capture.
# KEYS (tmux key names, space-separated, e.g. KEYS="Escape 4") are sent one by one before the capture.
set -euo pipefail
NAME=${1:?usage: term.sh NAME COLS ROWS [--] CMD...}; COLS=${2:?cols}; ROWS=${3:?rows}; shift 3
while [[ "${1:-}" == "--" ]]; do shift; done
(( $# )) || { echo "term.sh: missing command" >&2; exit 2; }
REPO=$(cd "$(dirname "$0")/.." && pwd)
SET=${SLIDES:-demo}
if [[ "$SET" != */* && -d "$REPO/slides/$SET" ]]; then SET_DIR=$REPO/slides/$SET
else SET_DIR=$(cd "${SLIDES_CWD:-$PWD}" && cd "$SET" && pwd) || { echo "term.sh: slide folder not found: $SET" >&2; exit 1; }
fi
mkdir -p "$SET_DIR/assets"
OUT=$SET_DIR/assets/$NAME.ans
S=capture-$$
# The pane stays open after CMD exits (sleep), so short commands can be captured too.
tmux new-session -d -s "$S" -x "$COLS" -y "$ROWS" -e TERM=xterm-256color "$(printf '%q ' "$@"); sleep 600"
trap 'tmux kill-session -t "$S" 2>/dev/null || true' EXIT
sleep "${DELAY:-2}"
for k in ${KEYS:-}; do tmux send-keys -t "$S" "$k"; sleep 0.6; done
tmux capture-pane -t "$S" -e -p > "$OUT"
echo "$OUT ($(wc -l < "$OUT") lines)"
