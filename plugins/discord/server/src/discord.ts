/**
 * Minimal Discord REST client: just what is needed to post messages as a bot.
 */

export const DISCORD_MAX_MESSAGE_LENGTH = 2000;
const MAX_CHUNKS = 10;
const MAX_RATE_LIMIT_RETRIES = 3;
const MAX_RETRY_WAIT_MS = 10_000;

export interface DiscordClientOptions {
  token: string;
  apiBase?: string;
  allowMentions?: boolean;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
}

export interface SendOptions {
  channelId: string;
  content: string;
  replyToMessageId?: string;
  silent?: boolean;
}

export interface PostedMessage {
  id: string;
  channelId: string;
  guildId?: string;
  url?: string;
}

export class DiscordApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: number,
  ) {
    super(message);
    this.name = "DiscordApiError";
  }
}

/** Discord's SUPPRESS_NOTIFICATIONS message flag. */
const FLAG_SUPPRESS_NOTIFICATIONS = 1 << 12;

/**
 * Split text into pieces no longer than `max`, preferring to break on
 * newlines, then spaces, and only cutting mid-word as a last resort.
 */
export function splitMessage(text: string, max = DISCORD_MAX_MESSAGE_LENGTH): string[] {
  const chunks: string[] = [];
  let rest = text;
  while (rest.length > max) {
    const window = rest.slice(0, max);
    let cut = window.lastIndexOf("\n");
    if (cut < max / 2) cut = window.lastIndexOf(" ");
    if (cut < max / 2) cut = max;
    chunks.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).replace(/^[\n ]/, "");
  }
  if (rest.length > 0) chunks.push(rest);
  return chunks.filter((c) => c.trim().length > 0);
}

export class DiscordClient {
  private readonly token: string;
  private readonly apiBase: string;
  private readonly allowMentions: boolean;
  private readonly fetchImpl: typeof fetch;
  private readonly sleep: (ms: number) => Promise<void>;

  constructor(opts: DiscordClientOptions) {
    this.token = opts.token;
    this.apiBase = (opts.apiBase ?? "https://discord.com/api/v10").replace(/\/$/, "");
    this.allowMentions = opts.allowMentions ?? false;
    this.fetchImpl = opts.fetchImpl ?? fetch;
    this.sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  }

  /**
   * Post a message, splitting it across several Discord messages if it is
   * longer than Discord's 2000-character limit. Only the first part replies
   * to `replyToMessageId`.
   */
  async sendMessage(opts: SendOptions): Promise<PostedMessage[]> {
    const chunks = splitMessage(opts.content);
    if (chunks.length === 0) throw new Error("Message content is empty.");
    if (chunks.length > MAX_CHUNKS) {
      throw new Error(
        `Message is too long (${opts.content.length} characters; at most ${MAX_CHUNKS} Discord messages are sent per call).`,
      );
    }

    const posted: PostedMessage[] = [];
    for (const [i, chunk] of chunks.entries()) {
      const body: Record<string, unknown> = {
        content: chunk,
        allowed_mentions: this.allowMentions
          ? { parse: ["users", "roles", "everyone"], replied_user: true }
          : { parse: [], replied_user: false },
      };
      if (i === 0 && opts.replyToMessageId) {
        body.message_reference = { message_id: opts.replyToMessageId, fail_if_not_exists: false };
      }
      if (opts.silent) body.flags = FLAG_SUPPRESS_NOTIFICATIONS;

      const msg = await this.request<{ id: string; channel_id: string; guild_id?: string }>(
        "POST",
        `/channels/${encodeURIComponent(opts.channelId)}/messages`,
        body,
      );
      posted.push({
        id: msg.id,
        channelId: msg.channel_id,
        guildId: msg.guild_id,
      });
    }

    // The create-message response usually omits guild_id; look it up once so
    // we can hand back clickable links.
    const guildId = posted[0].guildId ?? (await this.getGuildId(opts.channelId));
    for (const p of posted) {
      p.guildId = guildId;
      p.url = `https://discord.com/channels/${guildId ?? "@me"}/${p.channelId}/${p.id}`;
    }
    return posted;
  }

  private async getGuildId(channelId: string): Promise<string | undefined> {
    try {
      const ch = await this.request<{ guild_id?: string }>(
        "GET",
        `/channels/${encodeURIComponent(channelId)}`,
      );
      return ch.guild_id;
    } catch {
      return undefined;
    }
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      const res = await this.fetchImpl(`${this.apiBase}${path}`, {
        method,
        headers: {
          Authorization: `Bot ${this.token}`,
          "Content-Type": "application/json",
          "User-Agent": "DiscordBot (https://github.com/goldenwitch/claudeplugins, 0.1.0)",
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });

      if (res.status === 429 && attempt < MAX_RATE_LIMIT_RETRIES) {
        const data = (await res.json().catch(() => ({}))) as { retry_after?: number };
        const waitMs = Math.ceil((data.retry_after ?? 1) * 1000);
        if (waitMs <= MAX_RETRY_WAIT_MS) {
          await this.sleep(waitMs);
          continue;
        }
      }

      const text = await res.text();
      const data = text ? safeJson(text) : undefined;
      if (!res.ok) {
        const d = (data ?? {}) as { message?: string; code?: number };
        throw new DiscordApiError(explain(res.status, d.code, d.message), res.status, d.code);
      }
      return data as T;
    }
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function explain(status: number, code: number | undefined, message: string | undefined): string {
  const base = `Discord API error ${status}${code !== undefined ? ` (code ${code})` : ""}: ${message ?? "unknown error"}`;
  switch (code) {
    case 10003:
      return `${base}. The channel ID does not exist or the bot cannot see it.`;
    case 50001:
      return `${base}. The bot lacks access to this channel (it needs View Channel).`;
    case 50013:
      return `${base}. The bot lacks permission here (it needs Send Messages, and Send Messages in Threads for threads).`;
    case 50035:
      return `${base}. Discord rejected the message body.`;
  }
  if (status === 401) return `${base}. The bot token is invalid or was reset.`;
  return base;
}
