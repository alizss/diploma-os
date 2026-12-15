#!/bin/bash
set -e

# Ensure Finder double-click finds Homebrew / nvm / standard Node installs
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.nvm/versions/node/$(ls -1 "$HOME/.nvm/versions/node" 2>/dev/null | tail -n 1)/bin:$PATH"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
STUDIO_DIR="$SCRIPT_DIR/studio"

echo ""
echo "  Diploma OS Studio"
echo "  -----------------"

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "  Node.js is required (free, 1-minute install)."
  echo "  Opening https://nodejs.org ..."
  open "https://nodejs.org"
  echo ""
  read -p "  After installing Node.js, double-click this file again. Press Enter to close."
  exit 1
fi

cd "$STUDIO_DIR"

if [ ! -d "node_modules" ]; then
  echo "  First-time setup: installing local packages..."
  if [ -d "dist" ]; then
    npm install --omit=dev --no-audit --no-fund
  else
    npm install --no-audit --no-fund
    npm run build
  fi
elif [ ! -d "dist" ]; then
  echo "  Building Studio interface..."
  npm run build
fi

echo "  Starting local Studio (Ctrl+C to stop)..."
DIPLOMA_OS_OPEN=1 node server/index.mjs
