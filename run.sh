#!/bin/sh
set -eu
cd -P "$(dirname "$0")"
exec python3 -B -m http.server "${PORT:-8000}" --bind 127.0.0.1
