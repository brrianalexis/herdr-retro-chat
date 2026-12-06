#!/bin/sh
# Synthesizes the AIM Buddy List skin's own sounds with ffmpeg: a door that
# opens when a buddy signs on, and one that closes when they sign off.
# Pure synthesis (aevalsrc), no samples involved.
#
# Usage: sh skins/aim/sounds.sh [output-dir]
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

  # Scaled down first: a sum of voices over full scale would clip before
  # its peak could be measured.
  src="aevalsrc='0.1*($expr)':s=$RATE:c=mono:d=$dur"

  # Fade-out is done as a fade-in on the reversed clip, so no start-time math.
  shape="${extra}afade=t=in:d=0.004,areverse,afade=t=in:d=0.05,areverse"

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

# A latch: a short metallic tick, two damped partials and a breath of noise.
# Args: start.
latch() {
  printf 'gte(t,%s)*exp(-(t-%s)*70)*(sin(2*PI*1850*(t-%s))+0.6*sin(2*PI*2930*(t-%s))+0.5*(2*random(0)-1))' \
    "$1" "$1" "$1" "$1"
}

# A hinge creak: a reedy tone whose pitch climbs from `from` Hz by `rise` Hz
# per second, chopped by stick-slip pulses that speed up as the door swings.
# Args: start, length, from, rise.
creak() {
  ph="2*PI*($3*(t-$1)+$4*(t-$1)*(t-$1)/2)"
  slip="pow(abs(sin(PI*(26+34*(t-$1))*(t-$1))),5)"
  env="gte(t,$1)*lt(t,$1+$2)*sin(PI*(t-$1)/$2)"

  printf '%s*%s*(sin(%s)+0.55*sin(2*(%s))+0.4*sin(3*(%s))+0.25*sin(5*(%s)))' \
    "$env" "$slip" "$ph" "$ph" "$ph" "$ph"
}

# A wooden thump: a low tone that drops in pitch, with a burst of noise.
# Args: start, pitch, decay.
thump() {
  printf 'gte(t,%s)*exp(-(t-%s)*%s)*(sin(2*PI*(%s*(t-%s)+90*(1-exp(-(t-%s)*35))/35))+0.45*exp(-(t-%s)*60)*(2*random(1)-1))' \
    "$1" "$1" "$3" "$2" "$1" "$1" "$1"
}

# online: the latch turns, then the hinges creak upward as the door swings open.
ONLINE="0.5*($(latch 0))+0.3*($(latch 0.05))+0.8*($(creak 0.09 0.62 380 520))"
render online 0.8 -3 "$ONLINE" "highpass=f=150,lowpass=f=5200,"

# offline: a short creak down, the door meets its frame, the latch catches.
OFFLINE="0.45*($(creak 0 0.2 620 -900))+1.0*($(thump 0.2 95 22))+0.5*($(thump 0.215 180 40))+0.4*($(latch 0.27))"
render offline 0.7 -3 "$OFFLINE" "highpass=f=50,lowpass=f=4800,"
