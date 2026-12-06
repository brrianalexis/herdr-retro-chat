#!/bin/sh
# Development helpers for Retro Chat skins.
#
#   sh scripts/dev.sh start <home> [skin]   open an isolated Herdr window whose
#                                           home is <home>, link this checkout
#                                           into it and show the skin
#   sh scripts/dev.sh reload <home> [skin]  rebuild, relink (Herdr's hot reload
#                                           doesn't see edits through links) and
#                                           show the skin again
#   sh scripts/dev.sh check                 generated files up to date, and
#                                           herdr-app check on the mod
#
# <home> is any empty folder outside your real Herdr home, for example one in
# /tmp. The window shares Herdr's core with your own windows: same spaces and
# agents, its own layout, settings and mods. Screenshot it with
#   HERDR_APP_HOME=<home> herdr-app shot <file.png>

set -eu

REPO=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)

# The home these helpers must never touch: the person's own. (A caller's
# HERDR_APP_HOME is usually the scratch home being tested, so it isn't one.)
PROTECTED="$HOME/.config/herdr-app"

usage() {
  echo "usage: sh scripts/dev.sh start|reload <home> [skin] | check" >&2
  exit 2
}

# A folder's physical path, lowercased (macOS paths ignore case), or empty
# when it doesn't exist.
physical() {
  [ -d "$1" ] || return 0

  (CDPATH= cd -- "$1" && pwd -P) | tr '[:upper:]' '[:lower:]'
}

home_dir() {
  [ -n "${1:-}" ] || usage

  # Checked before creating anything, on resolved paths, so a symlink to a
  # real home doesn't slip through.
  wanted=$(physical "$1")

  printf '%s\n' "$PROTECTED" | while IFS= read -r protected; do
    [ -n "$protected" ] || continue

    real=$(physical "$protected")

    [ -n "$real" ] || continue

    case "$wanted" in
      "$real" | "$real"/*)
        echo "Refusing to use a real Herdr home ($protected): pick a scratch folder." >&2
        exit 1
        ;;
    esac
  done || exit 1

  mkdir -p "$1"

  (CDPATH= cd -- "$1" && pwd -P)
}

# True when a Herdr window answers on this home's socket.
running() {
  [ -S "$1/herdr-app.sock" ] && HERDR_APP_HOME="$1" herdr-app status >/dev/null 2>&1
}

show() {
  layout="retro-chat-${2:-msn7}"

  if [ ! -f "$REPO/layouts/$layout.json" ]; then
    echo "No layout $layout: is the skin built? (python3 scripts/build.py)" >&2
    exit 1
  fi

  HERDR_APP_HOME="$1" herdr-app do layout.switch --name "$layout" >/dev/null
  echo "Showing $layout in $1"
}

case "${1:-}" in
  start)
    home=$(home_dir "${2:-}")
    python3 "$REPO/scripts/build.py"

    if ! running "$home"; then
      # A socket left by a window that died would make us wait on nothing.
      rm -f "$home/herdr-app.sock"
      (HERDR_APP_HOME="$home" nohup herdr-app >"$home.log" 2>&1 &)

      i=0

      while ! running "$home" && [ "$i" -lt 20 ]; do
        sleep 1
        i=$((i + 1))
      done
    fi

    if ! running "$home"; then
      echo "Herdr didn't start; see $home.log" >&2
      exit 1
    fi

    HERDR_APP_HOME="$home" herdr-app do overlay.close --id frame-welcome >/dev/null 2>&1 || true
    HERDR_APP_HOME="$home" sh "$REPO/install.sh" --link >/dev/null
    show "$home" "${3:-}"
    ;;
  reload)
    home=$(home_dir "${2:-}")
    python3 "$REPO/scripts/build.py"
    HERDR_APP_HOME="$home" sh "$REPO/install.sh" --link >/dev/null
    show "$home" "${3:-}"
    ;;
  check)
    python3 "$REPO/scripts/build.py" --check
    (cd "$REPO" && herdr-app check mods/retro-chat)
    ;;
  *)
    usage
    ;;
esac
