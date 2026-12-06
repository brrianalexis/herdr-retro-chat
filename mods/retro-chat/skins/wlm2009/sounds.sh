#!/bin/sh
# Synthesizes Live Messenger 2009's own sounds from scratch with ffmpeg.
# Pure synthesis (aevalsrc), no samples: soft glass chimes, rounder and
# airier than the shared marimba ones.
#
# Usage: sh skins/wlm2009/sounds.sh [output-dir]
# Default output dir is the skin's sounds/ folder.

set -eu

FFMPEG="${FFMPEG:-ffmpeg}"

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
OUT_DIR="${1:-$SCRIPT_DIR/sounds}"

mkdir -p "$OUT_DIR"

RATE=44100

# Glass voice: a sine with a quiet octave and a twelfth above it, a slow
# shimmer between two partials a few Hz apart, and a 4 ms attack so the
# onset never clicks.
# Args: freq, start, decay.
glass() {
  printf 'gte(t,%s)*(1-exp(-(t-%s)*250))*exp(-(t-%s)*%s)*(sin(2*PI*%s*(t-%s))+0.35*sin(2*PI*(%s*2+3)*(t-%s))+0.12*exp(-(t-%s)*12)*sin(2*PI*%s*3*(t-%s)))' \
    "$2" "$2" "$2" "$3" "$1" "$2" "$1" "$2" "$2" "$1" "$2"
}

# Renders an expression, measures its peak, renders it again with the gain
# that puts the peak at the target, and encodes to MP3.
# Args: name, duration, target peak dBFS, expression.
render() {
  name=$1
  dur=$2
  target=$3
  expr=$4

  src="aevalsrc='$expr':s=$RATE:c=mono:d=$dur"

  # Fade-out is done as a fade-in on the reversed clip, so no start-time math.
  shape="lowpass=f=5200,afade=t=in:d=0.004,areverse,afade=t=in:d=0.12,areverse"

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

# online: an open fifth swelling into its octave (G4, D5, then G5), calm.
ONLINE="0.5*($(glass 392 0 4))+0.45*($(glass 587.33 0.14 4))+0.5*($(glass 783.99 0.3 3.5))"
render online 1.2 -4 "$ONLINE"

# offline: the same glass stepping back down and fading (D5, then G4).
OFFLINE="0.5*($(glass 587.33 0 5))+0.55*($(glass 392 0.16 4.5))"
render offline 0.9 -4 "$OFFLINE"
