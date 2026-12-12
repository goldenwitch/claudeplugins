# Setup checklist

This plugin is already set up for your Discord application `1330110506975100928`.
What's left needs your Discord login, your secret token, or a hosting account,
so only you can do it. It takes about 15 minutes.

## What only you can do

| # | Step | Where | Notes |
| --- | --- | --- | --- |
| 1 | Get the bot token | [Developer Portal](https://discord.com/developers/applications/1330110506975100928/bot) → **Reset Token** | This is a secret. Don't paste it into chat or commit it. The setup script asks for it with hidden input and saves it only to `server/.env`, which git ignores. |
| 2 | Add the bot to your server | [Invite link](https://discord.com/oauth2/authorize?client_id=1330110506975100928&scope=bot&permissions=274877975552) | Pick your server and click **Authorize**. You need **Manage Server** there. The link grants only View Channels, Send Messages, Read Message History (for replies) and Send Messages in Threads. |
| 3 | Run `npm run setup` | On your computer, in `plugins/discord/server` | Checks the token, lists the bot's channels, lets you pick a default and the allowed channels, generates `MCP_AUTH_TOKEN`, and writes `.env`. |
| 4 | Choose a host and deploy | Fly.io, Render or Cloud Run ([DEPLOY.md](DEPLOY.md)) | You need an account. A small paid plan may apply. Nothing has been deployed for you. |
| 5 | Add the custom connector in Claude Duet | Settings → Connectors → Add custom connector | URL: `https://<your-host>/mcp/<MCP_AUTH_TOKEN>`. The deploy script prints it. |

You don't need the application's **public key** (`f6d074f6…`). It's only
for checking Discord interactions such as slash commands, and this plugin only
sends messages. Leave **Interactions Endpoint URL** in the portal as it is.
The bot needs no privileged gateway intents.

## Commands, in order

```bash
cd plugins/discord/server
npm ci
npm run setup -- invite        # prints the invite link from step 2
npm run setup                  # step 3: paste the token when asked (input is hidden)
npm run build && npm run start:env   # optional local test on http://localhost:8080
FLY_APP=discord-mcp-<something-unique> ./scripts/deploy-fly.sh   # step 4 on Fly.io
```

## Where the secrets live

| Secret | Local | Deployed |
| --- | --- | --- |
| `DISCORD_BOT_TOKEN` | `server/.env` (mode 600, git-ignored) | The host's secret store: `fly secrets`, Render environment variables, or Google Secret Manager |
| `MCP_AUTH_TOKEN` | `server/.env` | Same as above. It's also part of the connector URL you paste into Claude, so treat that URL like a password. |

To rotate either secret: reset it, run `npm run setup` again (delete
`MCP_AUTH_TOKEN` from `.env` first to get a new one), and redeploy. If you
changed `MCP_AUTH_TOKEN`, update the connector URL in Claude too.

## Try it

In Claude Duet, with the connector enabled, ask: *"Send 'hello from Claude' to Discord."*
The reply should include a link to the posted message.

| Symptom | Fix |
| --- | --- |
| `401` from Discord | The token was reset or mistyped. Run `npm run setup` again. |
| `code 50013` / `50001` | The bot lacks permission in that channel. Check the channel's permission overrides for the bot's role. |
| `not in this server's allow-list` | Add the channel ID to `DISCORD_ALLOWED_CHANNEL_IDS` and redeploy. |
| Connector won't connect | Open `https://<your-host>/healthz`. It should return `{"ok":true}`. Then check that the URL ends in `/mcp/<token>`. |
