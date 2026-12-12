# Discord plugin

Lets Claude post messages to Discord. It's a small **remote MCP server**
(Streamable HTTP) that you host behind HTTPS. Claude connects to it as a
custom connector and gets one tool:

| Tool | What it does |
| --- | --- |
| `send_message` | Posts a message to a Discord channel or thread as your bot. Supports Discord markdown, replies (`reply_to_message_id`) and silent posts (`silent`). Messages longer than 2000 characters are split into several posts. |

```
Claude ──HTTPS (MCP)──▶ this server ──Discord REST API──▶ #your-channel
```

> **Start here: [SETUP.md](SETUP.md).** It's a short checklist for this
> repo's Discord app, ending with `npm run setup`, which does most of the
> work. [DEPLOY.md](DEPLOY.md) covers Fly.io, Render, Cloud Run and tunnels.
> The rest of this page is reference.

## 1. Create the Discord bot

For this repo's app (`1330110506975100928`), `npm run setup -- invite` prints
the invite link and `npm run setup` finds the channel IDs for you. For a
different app, set `DISCORD_APPLICATION_ID` before running it, or do it by hand:

1. Go to <https://discord.com/developers/applications> and click **New Application**.
2. Open **Bot**, then **Reset Token**, and copy the token. This is `DISCORD_BOT_TOKEN`.
   The bot doesn't need any privileged gateway intents.
3. Open **OAuth2 → URL Generator**. Tick the scope `bot`, then the permissions
   **View Channels**, **Send Messages**, **Read Message History** (needed for
   replies) and **Send Messages in Threads**. Open the generated URL and add
   the bot to your server.
4. In Discord, turn on **User Settings → Advanced → Developer Mode**. Then
   right-click the channel you want and choose **Copy Channel ID**.

## 2. Configure

All settings are environment variables (see `server/.env.example`):

| Variable | Required | Meaning |
| --- | --- | --- |
| `DISCORD_BOT_TOKEN` | yes | The bot token. |
| `MCP_AUTH_TOKEN` | yes | Shared secret that Claude must present, at least 24 characters. Generate it with `openssl rand -hex 32`. |
| `DISCORD_DEFAULT_CHANNEL_ID` | no | Channel used when Claude doesn't name one. |
| `DISCORD_ALLOWED_CHANNEL_IDS` | no (recommended) | Comma-separated channel IDs the server may post to. Other channels are refused. |
| `DISCORD_ALLOW_MENTIONS` | no | Default `false`. When false, `@everyone`, `@here`, role and user mentions show as text but don't ping anyone. |
| `MCP_ALLOWED_HOSTS` | no | Comma-separated `Host` header allow-list, such as `discord-mcp.example.com`. |
| `PORT` / `HOST` | no | Default `8080` / `0.0.0.0`. |
| `MCP_ALLOW_UNAUTHENTICATED` | no | Only for local testing. Turns off auth. |

## 3. Run it behind HTTPS

```bash
cd server
npm ci
npm run build
DISCORD_BOT_TOKEN=... MCP_AUTH_TOKEN=... DISCORD_DEFAULT_CHANNEL_ID=... npm start
```

Or use Docker:

```bash
docker build -t discord-mcp server
docker run -p 8080:8080 --env-file server/.env discord-mcp
```

The server speaks plain HTTP. Put it behind something that terminates TLS,
such as Fly.io, Render, Railway, Cloud Run, a reverse proxy like Caddy or
nginx, or `cloudflared tunnel` for a quick test. Claude must be able to reach
it from the public internet.

Endpoints:

- `POST /mcp`: MCP endpoint, authenticated with `Authorization: Bearer <MCP_AUTH_TOKEN>`.
- `POST /mcp/<MCP_AUTH_TOKEN>`: the same endpoint with the secret in the path, for clients that only accept a URL.
- `GET /healthz`: health check, no auth.

The server is stateless: it keeps no MCP sessions, so you can run several
replicas without sticky sessions.

## 4. Connect it to Claude

### As a custom connector (Claude Duet, claude.ai, Claude Desktop)

Custom connectors take a server URL, not custom headers. Use the
secret-in-path form:

1. Open **Settings → Connectors → Add custom connector**.
2. Name: `Discord`.
3. URL: `https://<your-host>/mcp/<MCP_AUTH_TOKEN>`
4. Leave the OAuth fields empty, then save and enable the connector in a chat.

Treat that URL like a password. Anyone who has it can post as your bot in
the allowed channels. To revoke access, change `MCP_AUTH_TOKEN`.

### As a Claude Code plugin

This repository is a plugin marketplace. Set the two variables, then install
the plugin:

```bash
export DISCORD_MCP_URL=https://<your-host>        # no trailing /mcp
export DISCORD_MCP_TOKEN=<MCP_AUTH_TOKEN>
claude plugin marketplace add goldenwitch/claudeplugins
claude plugin install discord@goldenwitch-plugins
```

The plugin's `.mcp.json` points Claude Code at `${DISCORD_MCP_URL}/mcp` and
sends the token as a bearer header.

## Development

```bash
cd server
npm install
npm test        # end-to-end tests against a fake Discord API
npm run setup   # interactive setup that writes .env
npm run dev     # watch mode
```

## Security notes

- Auth is required unless you explicitly turn it off. Tokens are compared in constant time.
- Use `DISCORD_ALLOWED_CHANNEL_IDS` to limit where Claude can post, and give
  the bot only the permissions listed above.
- Mass pings are off by default (`allowed_mentions: { parse: [] }`).
- If Discord rate-limits a request (HTTP 429), the server waits for the delay
  Discord gives and retries, up to three times.
