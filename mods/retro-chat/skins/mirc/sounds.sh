#!/bin/sh
# Synthesizes the mIRC skin's sounds with ffmpeg: square-wave beeps, the
# kind a PC speaker made. Pure synthesis (aevalsrc), no samples.
#
# Usage: sh skins/mirc/sounds.sh [output-dir]
# The default output dir is this skin's sounds/ folder.

set -eu

FFMPEG="${FFMPEG:-ffmpeg}"

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
OUT_DIR="${1:-$SCRIPT_DIR/sounds}"

mkdir -p "$OUT_DIR"

RATE=44100

# One beep: a square wave with its edges softened, so it never clicks.
# Args: freq, start, length.
beep() {
  printf 'between(t,%s,%s+%s)*min(1,(t-%s)*400)*min(1,(%s+%s-t)*200)*sgn(sin(2*PI*%s*(t-%s)))' \
    "$2" "$2" "$3" "$2" "$2" "$3" "$1" "$2"
}

# Renders an expression, measures its peak, then renders it again with the
# gain that puts the peak at the target, and encodes to MP3.
# Args: name, duration, target peak dBFS, expression.
render() {
  name=$1
  dur=$2
  target=$3
  expr=$4

  src="aevalsrc='$expr':s=$RATE:c=mono:d=$dur"

  # The low-pass takes the harshness off the square wave.
  shape="lowpass=f=3200,highpass=f=120"

  stats=$("$FFMPEG" -hide_banner -nostats -f lavfi -i "$src" \
    -af "$shape,volumedetect" -f null - 2>&1)
  peak=${stats##*max_volume: }
  peak=${peak%% dB*}

  "$FFMPEG" -hide_banner -loglevel error -y -f lavfi -i "$src" \
    -af "$shape,volume='pow(10,($target-($peak))/20)':precision=double" \
    -ac 1 -ar "$RATE" -c:a libmp3lame -b:a 96k -map_metadata -1 \
    "$OUT_DIR/$name.mp3"

  echo "$name.mp3 (raw peak $peak dB -> $target dB)"
}

# message: one plain beep.
render message 0.22 -5.5 "$(beep 880 0.01 0.16)"

# nudge: a ping and its answer, two quick beeps a fifth apart.
render nudge 0.4 -5.5 "$(beep 740 0.01 0.1)+$(beep 1110 0.17 0.14)"

# online: a short blip going up.
render online 0.26 -7.5 "$(beep 660 0.01 0.07)+$(beep 990 0.1 0.09)"

# offline: the same blip going down.
render offline 0.26 -7.5 "$(beep 990 0.01 0.07)+$(beep 660 0.1 0.09)"
