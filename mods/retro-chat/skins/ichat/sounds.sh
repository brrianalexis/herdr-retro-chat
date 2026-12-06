#!/bin/sh
# Synthesizes the iChat skin's own sounds from scratch with ffmpeg: soft
# bubbly pops, every one a sine whose pitch glides (aevalsrc, no samples).
#
# Usage: sh skins/ichat/sounds.sh [output-dir]
# Default output dir is the skin's sounds/ folder.

set -eu

FFMPEG="${FFMPEG:-ffmpeg}"

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
OUT_DIR="${1:-$SCRIPT_DIR/sounds}"

mkdir -p "$OUT_DIR"

RATE=44100

# A bubble: a sine gliding from one pitch to another while it dies away,
# with a soft octave on top and a ~3 ms attack so the onset never clicks.
# Args: start time, from Hz, to Hz, glide rate, decay.
pop() {
  printf 'gte(t,%s)*(1-exp(-(t-%s)*350))*exp(-(t-%s)*%s)*(sin(2*PI*(%s*(t-%s)+(%s-%s)*(1-exp(-(t-%s)*%s))/%s))+0.18*sin(4*PI*(%s*(t-%s)+(%s-%s)*(1-exp(-(t-%s)*%s))/%s)))' \
    "$1" "$1" "$1" "$5" \
    "$3" "$1" "$2" "$3" "$1" "$4" "$4" \
    "$3" "$1" "$2" "$3" "$1" "$4" "$4"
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

  # Fade-out is done as a fade-in on the reversed clip, so no start-time math.
  shape="lowpass=f=5000,afade=t=in:d=0.004,areverse,afade=t=in:d=0.06,areverse"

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

# message: two quick bubbles rising to the surface, the second one higher.
MESSAGE="0.9*($(pop 0 420 760 28 11))+0.8*($(pop 0.11 560 1040 30 10))"
render message 0.5 -3.5 "$MESSAGE"

# online: a low bubble swelling upward, then a bright one landing above it.
ONLINE="0.8*($(pop 0 300 600 14 7))+0.75*($(pop 0.2 600 900 22 6))"
render online 0.8 -4 "$ONLINE"

# offline: the same bubble sinking, its pitch gliding down as it fades.
OFFLINE="0.85*($(pop 0 720 360 9 7))"
render offline 0.6 -4 "$OFFLINE"
