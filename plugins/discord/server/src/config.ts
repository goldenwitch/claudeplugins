/**
 * Runtime configuration, read from environment variables.
 */
export interface Config {
  /** Discord bot token (from the Developer Portal → Bot → Reset Token). */
  discordBotToken: string;
  /** Channel used when the tool call does not name one. */
  defaultChannelId?: string;
  /** If non-empty, the only channel IDs the server will post to. */
  allowedChannelIds: Set<string>;
  /** Shared secret that callers must present (bearer token or URL path segment). */
  authToken?: string;
  /** Explicitly allow running without an auth token (local development only). */
  allowUnauthenticated: boolean;
  /** Allow @everyone / @here / role / user pings in posted messages. */
  allowMentions: boolean;
  /** Port to listen on. */
  port: number;
  /** Interface to bind. */
  host: string;
  /** Optional Host-header allow-list (DNS rebinding protection). */
  allowedHosts?: string[];
  /** Discord REST API base URL (overridable for tests). */
  discordApiBase: string;
}

const SNOWFLAKE = /^\d{17,20}$/;

function list(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function bool(value: string | undefined): boolean {
  return ["1", "true", "yes", "on"].includes((value ?? "").trim().toLowerCase());
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const discordBotToken = env.DISCORD_BOT_TOKEN?.trim();
  if (!discordBotToken) {
    throw new Error("DISCORD_BOT_TOKEN is required.");
  }

  const defaultChannelId = env.DISCORD_DEFAULT_CHANNEL_ID?.trim() || undefined;
  if (defaultChannelId && !SNOWFLAKE.test(defaultChannelId)) {
    throw new Error("DISCORD_DEFAULT_CHANNEL_ID must be a numeric Discord channel ID.");
  }

  const allowedChannelIds = new Set(list(env.DISCORD_ALLOWED_CHANNEL_IDS));
  for (const id of allowedChannelIds) {
    if (!SNOWFLAKE.test(id)) {
      throw new Error(`DISCORD_ALLOWED_CHANNEL_IDS contains an invalid channel ID: ${id}`);
    }
  }
  if (defaultChannelId && allowedChannelIds.size > 0 && !allowedChannelIds.has(defaultChannelId)) {
    allowedChannelIds.add(defaultChannelId);
  }

  const authToken = env.MCP_AUTH_TOKEN?.trim() || undefined;
  const allowUnauthenticated = bool(env.MCP_ALLOW_UNAUTHENTICATED);
  if (!authToken && !allowUnauthenticated) {
    throw new Error(
      "MCP_AUTH_TOKEN is required (generate one with `openssl rand -hex 32`). " +
        "Set MCP_ALLOW_UNAUTHENTICATED=true only for local testing.",
    );
  }
  if (authToken && authToken.length < 24) {
    throw new Error("MCP_AUTH_TOKEN must be at least 24 characters.");
  }

  const port = Number(env.PORT ?? 8080);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`PORT is invalid: ${env.PORT}`);
  }

  const allowedHosts = list(env.MCP_ALLOWED_HOSTS);

  return {
    discordBotToken,
    defaultChannelId,
    allowedChannelIds,
    authToken,
    allowUnauthenticated,
    allowMentions: bool(env.DISCORD_ALLOW_MENTIONS),
    port,
    host: env.HOST?.trim() || "0.0.0.0",
    allowedHosts: allowedHosts.length ? allowedHosts : undefined,
    discordApiBase: env.DISCORD_API_BASE?.trim() || "https://discord.com/api/v10",
  };
}
