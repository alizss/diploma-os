#!/bin/bash
set -e

# Ensure Finder double-click finds Homebrew / nvm / standard Node installs
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.nvm/versions/node/$(ls -1 "$HOME/.nvm/versions/node" 2>/dev/null | tail -n 1)/bin:$PATH"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
STUDIO_DIR="$SCRIPT_DIR/studio"

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "  Diploma OS Studio needs Node.js (free, 1-minute install)."
  echo "  Opening https://nodejs.org ..."
  open "https://nodejs.org"
  echo ""
  read -p "  After installing Node.js, double-click this file again. Press Enter to close."
  exit 1
fi

cd "$STUDIO_DIR"

if [ ! -d "dist" ]; then
  echo "  Building Studio interface (one-time)..."
  npm install --no-audit --no-fund
  npm run build
fi

# Starts Studio in the background (or reuses the running instance) and opens the browser
node server/ensure-running.mjs
