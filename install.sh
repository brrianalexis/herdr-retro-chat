#!/bin/sh
# Installs Retro Chat into the Herdr app's home (~/.config/herdr-app, or
# $HERDR_APP_HOME): one layout per skin with its preview and theme (built
# by scripts/build.py), and the mod.
#
# Usage:
#   sh install.sh            copy the files
#   sh install.sh --link     symlink them to this checkout (for development)
#   sh install.sh --remove   remove what an earlier install put there
#
# It never overwrites files it didn't install: if a target exists and isn't
# a link to this checkout (or a copy it made), it stops and says so.

set -eu

REPO=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
HOME_DIR="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
MARK=".retro-chat-install"

MODE=copy

case "${1:-}" in
  "") ;;
  --link) MODE=link ;;
  --remove) MODE=remove ;;
  *)
    echo "usage: sh install.sh [--link | --remove]" >&2
    exit 2
    ;;
esac

if [ ! -d "$HOME_DIR" ]; then
  echo "No Herdr app home at $HOME_DIR. Open Herdr once, or set HERDR_APP_HOME." >&2
  exit 1
fi

# The repo's generated per-skin files, then the mod.
ITEMS=""

for path in "$REPO"/layouts/retro-chat-*.json "$REPO"/layouts/retro-chat-*.svg "$REPO"/themes/retro-chat-*.json; do
  [ -e "$path" ] && ITEMS="$ITEMS ${path#"$REPO"/}"
done

ITEMS="$ITEMS mods/retro-chat"

# What earlier installs may have left: the single-layout version's files,
# and skins this checkout no longer has.
LEFTOVERS="layouts/retro-chat.json layouts/retro-chat.svg themes/retro-chat.json"

for path in "$HOME_DIR"/layouts/retro-chat-*.json "$HOME_DIR"/layouts/retro-chat-*.svg "$HOME_DIR"/themes/retro-chat-*.json; do
  if [ -e "$path" ] || [ -L "$path" ]; then
    rel=${path#"$HOME_DIR"/}

    # Names we generate are plain; anything else (spaces, copies with odd
    # characters) was never ours to begin with.
    case "$rel" in
      *[!A-Za-z0-9._/-]*) continue ;;
    esac

    case " $ITEMS " in
      *" $rel "*) ;;
      *) LEFTOVERS="$LEFTOVERS $rel" ;;
    esac
  fi
done

# A copy install lists the files it copied in its marker, one per line.
MANIFEST="$HOME_DIR/mods/retro-chat/$MARK"

listed() {
  [ -f "$MANIFEST" ] && grep -qxF -- "$1" "$MANIFEST"
}

# True when the target is ours: a link into this checkout, the copied mod
# folder (it holds the marker), or a file the marker lists. The single-layout
# version's files count when its marker is there: that version wrote none.
ours() {
  target="$HOME_DIR/$1"

  if [ -L "$target" ]; then
    case "$(readlink "$target")" in
      "$REPO"/*) return 0 ;;
    esac

    return 1
  fi

  if [ -d "$target" ] && [ -f "$target/$MARK" ]; then
    return 0
  fi

  if [ -f "$target" ] && listed "$1"; then
    return 0
  fi

  case "$1" in
    layouts/retro-chat.json | layouts/retro-chat.svg | themes/retro-chat.json)
      [ -f "$target" ] && [ -f "$MANIFEST" ] && return 0
      ;;
  esac

  return 1
}

for item in $ITEMS; do
  target="$HOME_DIR/$item"

  if [ -e "$target" ] || [ -L "$target" ]; then
    if ! ours "$item"; then
      echo "Refusing to touch $target: it wasn't installed by this script." >&2
      exit 1
    fi
  fi
done

# Leftovers go only when they're ours; anything else stays untouched.
for item in $LEFTOVERS; do
  target="$HOME_DIR/$item"

  if { [ -e "$target" ] || [ -L "$target" ]; } && ours "$item"; then
    rm -f -- "$target"
  fi
done

if [ "$MODE" = remove ]; then
  for item in $ITEMS; do
    rm -rf -- "${HOME_DIR:?}/$item"
  done

  echo "Removed Retro Chat from $HOME_DIR."

  # Tools > "Use retro sounds for Herdr alerts" points Herdr's own sounds at
  # this mod's files; they are gone now, so say where to put them back.
  if grep -q 'mods/retro-chat/' "$HOME_DIR/settings.json" 2>/dev/null; then
    echo "Note: settings.json still points Herdr's alert sounds at Retro Chat." >&2
    echo "Turn them off in Tools before removing, or reset them in Settings > Sounds." >&2
  fi

  exit 0
fi

for item in $ITEMS; do
  target="$HOME_DIR/$item"

  mkdir -p "$(dirname -- "$target")"
  rm -rf -- "$target"

  if [ "$MODE" = link ]; then
    ln -s "$REPO/$item" "$target"
  else
    cp -R "$REPO/$item" "$target"
  fi
done

if [ "$MODE" = copy ]; then
  for item in $ITEMS; do
    [ "$item" = mods/retro-chat ] || printf '%s\n' "$item"
  done > "$MANIFEST"
fi

echo "Installed Retro Chat into $HOME_DIR ($MODE)."
echo "Pick a Retro Chat layout in Settings > Look, or run: herdr-app do layout.switch --name retro-chat-msn7"
