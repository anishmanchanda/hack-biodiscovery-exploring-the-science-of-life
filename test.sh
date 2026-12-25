#!/bin/sh
set -eu
cd -P "$(dirname "$0")"
# Keep module resolution within the checkout on machines with restricted parent directories.
export NODE_OPTIONS="${NODE_OPTIONS:-} --preserve-symlinks --preserve-symlinks-main"
exec node --test test/*.test.js
