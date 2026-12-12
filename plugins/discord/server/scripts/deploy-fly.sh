#!/usr/bin/env bash
# Deploy to Fly.io using the .env written by `npm run setup`.
# Needs: flyctl installed and `fly auth login` done. Creates the app if it does
# not exist. Fly may bill for the machine; check https://fly.io/pricing first.
#
#   FLY_APP=my-discord-mcp ./scripts/deploy-fly.sh
set -euo pipefail
cd "$(dirname "$0")/.."

APP="${FLY_APP:-}"
if [[ -z "$APP" ]]; then
  echo "Set FLY_APP to a globally unique app name, e.g. FLY_APP=discord-mcp-$RANDOM $0" >&2
  exit 1
fi
command -v fly >/dev/null || { echo "Install flyctl: https://fly.io/docs/flyctl/install/" >&2; exit 1; }
[[ -f .env ]] || { echo "No .env found. Run: npm run setup" >&2; exit 1; }
fly auth whoami >/dev/null || { echo "Run: fly auth login" >&2; exit 1; }

if ! fly status --app "$APP" >/dev/null 2>&1; then
  fly apps create "$APP"
fi

# Secrets go to Fly's encrypted secret store, staged until the deploy below.
# Pin the Host header to the app's own hostname (DNS-rebinding protection).
{ grep -E '^[A-Z0-9_]+=' .env; echo "MCP_ALLOWED_HOSTS=$APP.fly.dev"; } \
  | fly secrets import --app "$APP" --stage

fly deploy --app "$APP" --config fly.toml --ha=false

TOKEN="$(grep -E '^MCP_AUTH_TOKEN=' .env | cut -d= -f2-)"
URL="https://$APP.fly.dev"
echo
echo "Health check: $(curl -fsS "$URL/healthz" || echo 'not answering yet')"
echo
echo "Custom connector URL (treat as a password):"
echo "  $URL/mcp/$TOKEN"
