#!/usr/bin/env bash
# Run a Diapocalypse command in Docker on a slide folder, writing into an output folder.
#   docker/diapocalypse.sh SLIDES_DIR OUT_DIR [COMMAND ARGS...]    (COMMAND defaults to build)
#   docker/diapocalypse.sh slides/my-talk out pdf notes            → out/pdf/my-talk-notes.pdf
# Without a local image, asks whether to pull it from Docker Hub or ghcr.io, or to build it here.
# DIAPOCALYPSE_IMAGE forces an image (no question). DELAY and KEYS are passed to `term`.
# A pulled image is not updated automatically: `docker pull IMAGE` to update it.
set -euo pipefail
LOCAL_IMAGE=diapocalypse
DOCKERHUB_IMAGE=ddesmarest/diapocalypse
GHCR_IMAGE=ghcr.io/ddesmarest/diapocalypse
REPO=$(cd "$(dirname "$0")/.." && pwd)

(( $# >= 2 )) || { sed -n '2,7s/^# \{0,1\}//p' "$0" >&2; exit 2; }
SLIDES_DIR=$(cd "$1" 2>/dev/null && pwd) || { echo "❌ error: slide folder not found: $1" >&2; exit 1; }
mkdir -p "$2"   # created by us, not by Docker as root
OUT_DIR=$(cd "$2" && pwd)
shift 2

has_image() { docker image inspect -f . "$1" >/dev/null 2>&1; }

build_local() {
  echo "🔨 Building the image $LOCAL_IMAGE from $REPO…" >&2
  docker build -t "$LOCAL_IMAGE" "$REPO" >&2
  IMAGE=$LOCAL_IMAGE
}

pull() {
  echo "📥 Pulling $1…" >&2
  if docker pull "$1" >&2; then IMAGE=$1
  else echo "🚧 Could not pull $1, building the image locally instead." >&2; build_local
  fi
}

# Sets IMAGE: the forced one, else the first found locally, else the one the user picks.
pick_image() {
  if [[ -n "${DIAPOCALYPSE_IMAGE:-}" ]]; then IMAGE=$DIAPOCALYPSE_IMAGE; return; fi
  for IMAGE in "$LOCAL_IMAGE" "$GHCR_IMAGE" "$DOCKERHUB_IMAGE"; do has_image "$IMAGE" && return; done
  if [[ ! -t 0 || ! -t 2 ]]; then build_local; return; fi
  cat >&2 <<EOF
🔍 No Diapocalypse image found locally. Use:
  1) 🐳 Docker Hub $DOCKERHUB_IMAGE
  2) 🐙 GitHub     $GHCR_IMAGE
  3) 🔨 Build it locally from this repository  (default)
EOF
  while true; do
    read -r -p "❓ Choice [3]: " choice || choice=3
    case "$choice" in
      1) pull "$DOCKERHUB_IMAGE"; return ;;
      2) pull "$GHCR_IMAGE"; return ;;
      3|"") build_local; return ;;
      *) echo "🤔 Please answer 1, 2 or 3." >&2 ;;
    esac
  done
}
pick_image

TTY=(); [[ -t 0 && -t 1 ]] && TTY=(-it)
ENV=(-e "NAME=$(basename "$SLIDES_DIR")")
[[ -n "${DELAY:-}" ]] && ENV+=(-e "DELAY=$DELAY")
[[ -n "${KEYS:-}" ]] && ENV+=(-e "KEYS=$KEYS")
exec docker run --rm "${TTY[@]}" "${ENV[@]}" \
  -v "$SLIDES_DIR:/slides" -v "$OUT_DIR:/out" \
  "$IMAGE" "$@"
