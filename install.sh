#!/bin/sh
# Installs Retro Chat into the Herdr app's home (~/.config/herdr-app, or
# $HERDR_APP_HOME): the layout, its preview, its theme and the mod.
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

ITEMS="layouts/retro-chat.json layouts/retro-chat.svg themes/retro-chat.json mods/retro-chat"

# True when the target is ours: a link into this checkout, or a copy we marked.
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

  if [ -f "$target" ] && [ -f "$HOME_DIR/mods/retro-chat/$MARK" ]; then
    return 0
  fi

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
  : > "$HOME_DIR/mods/retro-chat/$MARK"
fi

echo "Installed Retro Chat into $HOME_DIR ($MODE)."
echo "Pick it in Settings > Look, or run: herdr-app do layout.switch --name retro-chat"
