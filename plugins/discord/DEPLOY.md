# Deploying

Each option below gives you an HTTPS URL and keeps secrets in the host's
secret store. Options A2 to D deploy from your own computer and read
`server/.env`, so run `npm run setup` first for those. Check current
pricing before you create anything. None of these has been run for you.

## Option A: GitHub Actions to Fly.io (recommended)

`.github/workflows/discord-mcp-deploy.yml` deploys from CI using GitHub
secrets. [SETUP.md](SETUP.md) lists the secrets and variables it needs.
Start it from Actions → **discord-mcp deploy** → Run workflow.

To target another host, keep the "Check configuration" and test steps and
replace the Fly steps. For example, `google-github-actions/deploy-cloudrun`
can read the same GitHub secrets.

## Option A2: Fly.io from your own computer

Fly gives you `https://<app>.fly.dev`. The machine stops when idle and starts
again on the next request in a few seconds.

```bash
# once: install flyctl (https://fly.io/docs/flyctl/install/) and log in
fly auth login

cd plugins/discord/server
FLY_APP=discord-mcp-<something-unique> ./scripts/deploy-fly.sh
```

The script:

1. Creates the app if it doesn't exist.
2. Imports every line of `.env` into Fly's encrypted secrets, plus `MCP_ALLOWED_HOSTS=<app>.fly.dev`.
3. Builds the Dockerfile and deploys it on one small machine.
4. Prints the health check result and the connector URL.

Run it again to redeploy after changes.

## Option B: Render (blueprint)

The repo root has `render.yaml`.

1. Push this branch to GitHub, and merge it if you want to deploy from `main`.
2. In Render, choose **New → Blueprint** and pick `goldenwitch/claudeplugins`.
3. When asked, enter `DISCORD_BOT_TOKEN`, `DISCORD_DEFAULT_CHANNEL_ID` and
   `DISCORD_ALLOWED_CHANNEL_IDS`, copying them from your `.env`. Render
   generates `MCP_AUTH_TOKEN` for you. Read it from the service's
   **Environment** tab.
4. Your connector URL is `https://<service>.onrender.com/mcp/<MCP_AUTH_TOKEN>`.

The blueprint uses the `starter` plan. The free plan sleeps when idle, and the
first call after it wakes can time out in Claude.

## Option C: Google Cloud Run

```bash
cd plugins/discord/server
PROJECT=<your-gcp-project> REGION=us-central1
gcloud config set project "$PROJECT"
gcloud services enable run.googleapis.com secretmanager.googleapis.com cloudbuild.googleapis.com

# Store both secrets in Secret Manager. The values are read from .env and never echoed.
grep '^DISCORD_BOT_TOKEN=' .env | cut -d= -f2- | tr -d '\n' | gcloud secrets create discord-bot-token --data-file=-
grep '^MCP_AUTH_TOKEN='    .env | cut -d= -f2- | tr -d '\n' | gcloud secrets create discord-mcp-auth-token --data-file=-

gcloud run deploy discord-mcp --source . --region "$REGION" --allow-unauthenticated \
  --set-secrets DISCORD_BOT_TOKEN=discord-bot-token:latest,MCP_AUTH_TOKEN=discord-mcp-auth-token:latest \
  --set-env-vars "^@^DISCORD_DEFAULT_CHANNEL_ID=$(grep '^DISCORD_DEFAULT_CHANNEL_ID=' .env | cut -d= -f2-)@DISCORD_ALLOWED_CHANNEL_IDS=$(grep '^DISCORD_ALLOWED_CHANNEL_IDS=' .env | cut -d= -f2-)"
```

`--allow-unauthenticated` only means Google's own IAM check is off. The server
still requires `MCP_AUTH_TOKEN`. If the service account can't read the
secrets, grant it **Secret Manager Secret Accessor**.

## Option D: Your own machine plus a tunnel (free, for testing)

```bash
cd plugins/discord/server && npm run build && npm run start:env
cloudflared tunnel --url http://localhost:8080   # prints https://<random>.trycloudflare.com
```

The URL changes every time you run it, and it only works while your computer
is on, so this is only good for a quick test.
