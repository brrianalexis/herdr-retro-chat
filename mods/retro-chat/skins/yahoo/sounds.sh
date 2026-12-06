#!/bin/sh
# Synthesizes this skin's own sounds from scratch with ffmpeg (aevalsrc, no
# samples).
#
# Usage: sh skins/yahoo/sounds.sh [output-dir]
# Default output dir is the skin's sounds/ folder.

set -eu

FFMPEG="${FFMPEG:-ffmpeg}"

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
OUT_DIR="${1:-$SCRIPT_DIR/sounds}"

mkdir -p "$OUT_DIR"

RATE=44100

# Renders an expression, measures its peak, then renders it again with the
# gain that puts the peak at the target, and encodes to MP3.
# Args: name, duration, target peak dBFS, expression, extra filters.
render() {
  name=$1
  dur=$2
  target=$3
  expr=$4
  extra=$5

  src="aevalsrc='$expr':s=$RATE:c=mono:d=$dur"
  shape="${extra}afade=t=in:d=0.004,areverse,afade=t=in:d=0.04,areverse"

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

# One burst of the buzzer: on at $1 for $2 seconds, with soft edges.
burst() {
  printf 'gte(t,%s)*(1-exp(-(t-%s)*350))*min(1,exp(-(t-%s-%s)*140))' "$1" "$1" "$1" "$2"
}

# A square reed: hard on and off, the buzzer's rasp.
reed() {
  printf '(2*gte(sin(2*PI*%s*t),0)-1)' "$1"
}

# nudge (the Buzz!): a door buzzer. One low square reed with a thinner one
# just off its octave, so the tone wobbles, and a fast rattle; a short burst,
# a breath, then a longer one.
REEDS="$(reed 147)+0.35*$(reed 297)"
RATTLE="(0.72+0.28*sin(2*PI*47*t))"
BUZZ="0.1*($REEDS)*$RATTLE*($(burst 0 0.13)+$(burst 0.2 0.3))"

# A bit under -3: MP3 encoding overshoots the reeds' hard edges.
render nudge 0.65 -4 "$BUZZ" "lowpass=f=3000,highpass=f=40,"
