#!/bin/sh
# Synthesizes the ICQ skin's own sounds from scratch with ffmpeg.
# Pure synthesis (aevalsrc): no voice, no samples.
#
# Usage: sh skins/icq/sounds.sh [output-dir]
# Default output dir is the skin's sounds/ folder.

set -eu

FFMPEG="${FFMPEG:-ffmpeg}"

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
OUT_DIR="${1:-$SCRIPT_DIR/sounds}"

mkdir -p "$OUT_DIR"

RATE=44100

# A reedy chirp: a tone with two soft overtones whose pitch slides while it
# rings, with a ~3 ms attack so the onset never clicks.
# Args: start, freq at onset, slide in Hz per second, decay.
chirp() {
  phase="2*PI*($2*(t-$1)+0.5*($3)*(t-$1)*(t-$1))"

  printf 'gte(t,%s)*(1-exp(-(t-%s)*350))*exp(-(t-%s)*%s)*(sin(%s)+0.4*sin(2*(%s))+0.18*sin(3*(%s)))' \
    "$1" "$1" "$1" "$4" "$phase" "$phase" "$phase"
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

# message: a short high note that tips upward, then a longer, lower one that
# sags: the two-note "something came in" chirp, a fifth apart.
# Kept under full scale, so the measured peak is the real one.
MESSAGE="0.4*($(chirp 0 622 260 16))+0.5*($(chirp 0.17 415 -70 7))"

# Target is a bit high because the MP3 encoder shaves the soft onsets: the
# file peaks around -3 dBFS.
render message 0.62 -2.5 "$MESSAGE"
