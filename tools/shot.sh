#!/bin/sh
# Render one mode to a PNG with headless Chromium.
#   tools/shot.sh <mode> [out.png] [yaw-radians] [time-ms]
# SIZE=w,h sets the window (default 1200,900). Serves the repo on a temporary port, so it works from any cwd. Prints the PNG path and any page errors.
set -e
mode=${1:?usage: tools/shot.sh <mode> [out.png] [yaw] [time-ms]}
out=$(realpath -m "${2:-/tmp/ribcage-$mode.png}")
yaw=${3:-0}
t=${4:-3000}
root=$(cd "$(dirname "$0")/.." && pwd)
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$root" >/dev/null 2>&1 &
srv=$!
trap 'kill $srv' EXIT
sleep 0.5
timeout 90 chromium --headless=new --window-size=${SIZE:-1200,900} --virtual-time-budget=$((t + 5000)) \
  --enable-logging=stderr --v=0 --screenshot="$out" \
  "http://127.0.0.1:$port/?mode=$mode&yaw=$yaw&t=$t" 2>&1 \
  | grep -E 'CONSOLE' | grep -viE 'swiftshader|GPU stall|GL Driver' || true
echo "$out"
