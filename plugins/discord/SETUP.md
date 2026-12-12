# Setup checklist

This plugin is already set up for your Discord application `1330110506975100928`.
Deployment runs through GitHub Actions, reading the bot token from a GitHub
secret. What's left needs your Discord login, your secrets, or a hosting
account, so only you can do it. It takes about 15 minutes.

## What only you can do

| # | Step | Where | Notes |
| --- | --- | --- | --- |
| 1 | Add the bot to your server | [Invite link](https://discord.com/oauth2/authorize?client_id=1330110506975100928&scope=bot&permissions=274877975552) | Pick your server and click **Authorize**. You need **Manage Server** there. The link grants only View Channels, Send Messages, Read Message History (for replies) and Send Messages in Threads. |
| 2 | Find the channel IDs | Discord → User Settings → Advanced → **Developer Mode**, then right-click a channel → **Copy Channel ID** | Or run `npm run setup` locally, which lists them for you. It also writes the token to a local `.env`; delete that file afterwards if you only deploy from CI. |
| 3 | Create the Fly app once | `fly auth login`, then `fly apps create discord-mcp-<unique>`, then `fly tokens create deploy --app discord-mcp-<unique>` | Needs a Fly.io account. A small paid plan may apply. CI never creates apps itself. |
| 4 | Add GitHub secrets and variables | Repo → Settings → Secrets and variables → Actions | **Secrets:** `DISCORD_BOT_TOKEN` (Developer Portal → Bot → Reset Token), `MCP_AUTH_TOKEN` (`openssl rand -hex 32`), `FLY_API_TOKEN` (from step 3). **Variables:** `FLY_APP`, `DISCORD_DEFAULT_CHANNEL_ID`, and optionally `DISCORD_ALLOWED_CHANNEL_IDS` (comma-separated). |
| 5 | Run the deploy | Actions → **discord-mcp deploy** → Run workflow | Runs tests, copies the secrets into Fly's secret store, deploys and checks `/healthz`. It only runs when you start it. |
| 6 | Add the custom connector in Claude Duet | Settings → Connectors → Add custom connector | URL: `https://<FLY_APP>.fly.dev/mcp/<MCP_AUTH_TOKEN>`. Treat it like a password. |

You don't need the application's **public key** (`f6d074f6…`). It's only
for checking Discord interactions such as slash commands, and this plugin only
sends messages. Leave **Interactions Endpoint URL** in the portal as it is.
The bot needs no privileged gateway intents.

The workflow is `.github/workflows/discord-mcp-deploy.yml`. The `discord-mcp`
GitHub environment it uses is created on the first run. To require approval
before each deploy, add yourself as a required reviewer on that environment.
Pull requests that touch the server also run `discord-mcp tests` (typecheck,
tests and a Docker build).

To deploy from your own computer instead, see [DEPLOY.md](DEPLOY.md).

## Where the secrets live

| Secret | Source of truth | Copied to at deploy |
| --- | --- | --- |
| `DISCORD_BOT_TOKEN` | GitHub Actions secret | Fly secrets (encrypted). The workflow passes it through stdin and never logs it. |
| `MCP_AUTH_TOKEN` | GitHub Actions secret | Fly secrets. It's also part of the connector URL you paste into Claude, so treat that URL like a password. |
| `FLY_API_TOKEN` | GitHub Actions secret | Not copied. Scoped to deploying this one app. |

To rotate a secret, update the GitHub secret and run the deploy again. If you
changed `MCP_AUTH_TOKEN`, update the connector URL in Claude too.

## Try it

In Claude Duet, with the connector enabled, ask: *"Send 'hello from Claude' to Discord."*
The reply should include a link to the posted message.

| Symptom | Fix |
| --- | --- |
| `401` from Discord | The token was reset or mistyped. Update the `DISCORD_BOT_TOKEN` secret and redeploy. |
| `code 50013` / `50001` | The bot lacks permission in that channel. Check the channel's permission overrides for the bot's role. |
| `not in this server's allow-list` | Add the channel ID to the `DISCORD_ALLOWED_CHANNEL_IDS` variable and redeploy. |
| Connector won't connect | Open `https://<your-host>/healthz`. It should return `{"ok":true}`. Then check that the URL ends in `/mcp/<token>`. |
