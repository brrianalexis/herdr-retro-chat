#!/bin/sh
# Generates the original retro-chat sound effects from scratch with ffmpeg.
# Every sound is pure synthesis (aevalsrc), no samples involved.
#
# Usage: sh art/sounds.sh [output-dir]
# Default output dir is the mod's sounds/ folder.

set -eu

FFMPEG="${FFMPEG:-ffmpeg}"

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
OUT_DIR="${1:-$SCRIPT_DIR/../sounds}"

mkdir -p "$OUT_DIR"

RATE=44100

# Marimba/glass voice: fundamental plus a 4x overtone that dies quickly,
# with a ~2.5 ms attack ramp so the onset never clicks.
# Args: freq, start, body decay, overtone level.
voice() {
  printf 'gte(t,%s)*(1-exp(-(t-%s)*400))*exp(-(t-%s)*%s)*(sin(2*PI*%s*(t-%s))+%s*exp(-(t-%s)*30)*sin(2*PI*%s*4*(t-%s)))' \
    "$2" "$2" "$2" "$3" "$1" "$2" "$4" "$2" "$1" "$2"
}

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

  # Fade-out is done as a fade-in on the reversed clip, so no start-time math.
  shape="${extra}afade=t=in:d=0.004,areverse,afade=t=in:d=0.06,areverse"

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

# message: two quick bright rising tones (A5 then E6), a happy "ping-ping".
MESSAGE="0.6*($(voice 880 0 9 0.3))+0.55*($(voice 1318.51 0.085 8 0.25))"
render message 0.5 -3 "$MESSAGE" ""

# online: gentle C-E-G arpeggio, rounder and softer (little overtone).
ONLINE="0.5*($(voice 523.25 0 6 0.12))+0.45*($(voice 659.26 0.12 6 0.1))+0.45*($(voice 783.99 0.24 5 0.1))"
render online 0.8 -4 "$ONLINE" ""

# offline: two soft descending tones (E5 down to A4), mellow, no sparkle.
OFFLINE="0.55*($(voice 659.26 0 8 0.08))+0.55*($(voice 440 0.13 7 0.05))"
render offline 0.5 -4 "$OFFLINE" ""

# nudge: low buzzing hum (110 Hz, a few harmonics) with vibrato and a fast
# tremolo, plus three wooden knocks with a pitch drop, like a window rattling.
HUM_PHASE="2*PI*110*t+2.5*sin(2*PI*6*t)"
HUM="(sin($HUM_PHASE)+0.5*sin(2*($HUM_PHASE))+0.25*sin(3*($HUM_PHASE)))"
HUM_ENV="(1-exp(-t*30))*exp(-t*1.6)*(0.55+0.45*sin(2*PI*16*t))"
knock() {
  printf 'gte(t,%s)*exp(-(t-%s)*45)*(sin(2*PI*(150*(t-%s)+260*(1-exp(-(t-%s)*40))/40))+0.35*exp(-(t-%s)*120)*(2*random(0)-1))' \
    "$1" "$1" "$1" "$1" "$1"
}
NUDGE="0.8*$HUM*$HUM_ENV+0.7*($(knock 0))+0.6*($(knock 0.16))+0.5*($(knock 0.32))"

# Target is a bit lower because the knock transients overshoot ~0.6 dB in MP3.
render nudge 0.9 -3.6 "$NUDGE" "lowpass=f=2200,highpass=f=60,"

# typing: a tiny soft tick, a damped high blip with a breath of noise.
TYPING="exp(-t*90)*(1-exp(-t*2000))*(sin(2*PI*2400*t)+0.3*(2*random(0)-1))"
render typing 0.15 -18 "$TYPING" "lowpass=f=6000,"
