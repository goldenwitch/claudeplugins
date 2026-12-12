import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { splitMessage } from "../src/discord.js";

const TOKEN = "test-auth-token-0123456789abcdef";
const CHANNEL = "111111111111111111";
const OTHER_CHANNEL = "222222222222222222";
const GUILD = "999999999999999999";

interface Recorded {
  method: string;
  url: string;
  auth?: string;
  body?: any;
}

/** Fake Discord REST API. */
function startFakeDiscord(): Promise<{ server: Server; base: string; calls: Recorded[] }> {
  const calls: Recorded[] = [];
  let nextId = 500000000000000000n;
  let rateLimitedOnce = false;
  const server = createServer(async (req: IncomingMessage, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : undefined;
    calls.push({ method: req.method!, url: req.url!, auth: req.headers.authorization, body });
    res.setHeader("Content-Type", "application/json");

    const m = /^\/api\/v10\/channels\/(\d+)(\/messages)?$/.exec(req.url!);
    if (!m) return res.writeHead(404).end(JSON.stringify({ message: "Not Found", code: 0 }));
    const [, channelId, messages] = m;

    if (channelId === "333333333333333333") {
      return res.writeHead(403).end(JSON.stringify({ message: "Missing Permissions", code: 50013 }));
    }
    if (body?.content === "rate-limit-me" && !rateLimitedOnce) {
      rateLimitedOnce = true;
      return res.writeHead(429).end(JSON.stringify({ message: "rate limited", retry_after: 0.01 }));
    }
    if (req.method === "GET" && !messages) {
      return res.end(JSON.stringify({ id: channelId, guild_id: GUILD }));
    }
    if (req.method === "POST" && messages) {
      return res.end(JSON.stringify({ id: String(nextId++), channel_id: channelId }));
    }
    res.writeHead(405).end("{}");
  });
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as AddressInfo;
      resolve({ server, base: `http://127.0.0.1:${port}/api/v10`, calls });
    }),
  );
}

function listen(app: ReturnType<typeof createApp>): Promise<{ server: Server; url: string }> {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as AddressInfo;
      resolve({ server, url: `http://127.0.0.1:${port}` });
    });
  });
}

async function connect(url: string, headers?: Record<string, string>) {
  const client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers } }));
  return client;
}

describe("splitMessage", () => {
  it("keeps short messages whole", () => {
    assert.deepEqual(splitMessage("hello"), ["hello"]);
  });
  it("splits on newlines under the limit", () => {
    const text = `${"a".repeat(1500)}\n${"b".repeat(1500)}`;
    const parts = splitMessage(text);
    assert.equal(parts.length, 2);
    assert.ok(parts.every((p) => p.length <= 2000));
    assert.equal(parts.join("\n"), text);
  });
  it("hard-cuts text with no break points", () => {
    const parts = splitMessage("x".repeat(4500));
    assert.deepEqual(parts.map((p) => p.length), [2000, 2000, 500]);
  });
});

describe("Discord MCP server", () => {
  let discord: Awaited<ReturnType<typeof startFakeDiscord>>;
  let mcp: { server: Server; url: string };

  before(async () => {
    discord = await startFakeDiscord();
    const config = loadConfig({
      DISCORD_BOT_TOKEN: "bot-token",
      DISCORD_DEFAULT_CHANNEL_ID: CHANNEL,
      DISCORD_ALLOWED_CHANNEL_IDS: `${OTHER_CHANNEL},333333333333333333`,
      MCP_AUTH_TOKEN: TOKEN,
      DISCORD_API_BASE: discord.base,
      HOST: "127.0.0.1",
    });
    mcp = await listen(createApp(config));
  });

  after(() => {
    mcp.server.close();
    discord.server.close();
  });

  it("rejects requests without the auth token", async () => {
    const res = await fetch(`${mcp.url}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    assert.equal(res.status, 401);
    const wrong = await fetch(`${mcp.url}/mcp/not-the-token`, { method: "POST" });
    assert.equal(wrong.status, 401);
  });

  it("serves /healthz without auth", async () => {
    const res = await fetch(`${mcp.url}/healthz`);
    assert.equal(res.status, 200);
  });

  it("lists the send_message tool (bearer auth)", async () => {
    const client = await connect(`${mcp.url}/mcp`, { Authorization: `Bearer ${TOKEN}` });
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name), ["send_message"]);
    await client.close();
  });

  it("posts to the default channel (path-token auth) without pinging", async () => {
    const client = await connect(`${mcp.url}/mcp/${TOKEN}`);
    const result: any = await client.callTool({
      name: "send_message",
      arguments: { content: "Hello @everyone from Claude" },
    });
    assert.ok(!result.isError, JSON.stringify(result));
    assert.equal(result.structuredContent.channel_id, CHANNEL);
    assert.match(result.structuredContent.urls[0], new RegExp(`^https://discord.com/channels/${GUILD}/${CHANNEL}/\\d+$`));

    const post = discord.calls.find((c) => c.method === "POST" && c.body?.content?.startsWith("Hello"));
    assert.ok(post);
    assert.equal(post.auth, "Bot bot-token");
    assert.deepEqual(post.body.allowed_mentions, { parse: [], replied_user: false });
    await client.close();
  });

  it("replies, sends silently, and splits long messages", async () => {
    const client = await connect(`${mcp.url}/mcp/${TOKEN}`);
    const long = `${"a".repeat(1900)}\n${"b".repeat(1900)}`;
    const result: any = await client.callTool({
      name: "send_message",
      arguments: {
        content: long,
        channel_id: OTHER_CHANNEL,
        reply_to_message_id: "444444444444444444",
        silent: true,
      },
    });
    assert.ok(!result.isError, JSON.stringify(result));
    assert.equal(result.structuredContent.message_ids.length, 2);
    const posts = discord.calls.filter((c) => c.method === "POST" && c.url.includes(OTHER_CHANNEL));
    assert.equal(posts.length, 2);
    assert.equal(posts[0].body.message_reference.message_id, "444444444444444444");
    assert.equal(posts[1].body.message_reference, undefined);
    assert.equal(posts[0].body.flags, 4096);
    await client.close();
  });

  it("refuses channels outside the allow-list", async () => {
    const client = await connect(`${mcp.url}/mcp/${TOKEN}`);
    const before = discord.calls.length;
    const result: any = await client.callTool({
      name: "send_message",
      arguments: { content: "hi", channel_id: "555555555555555555" },
    });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /allow-list/);
    assert.equal(discord.calls.length, before);
    await client.close();
  });

  it("reports Discord permission errors helpfully", async () => {
    const client = await connect(`${mcp.url}/mcp/${TOKEN}`);
    const result: any = await client.callTool({
      name: "send_message",
      arguments: { content: "hi", channel_id: "333333333333333333" },
    });
    assert.equal(result.isError, true);
    assert.match(result.content[0].text, /50013.*Send Messages/);
    await client.close();
  });

  it("retries after a 429 rate limit", async () => {
    const client = await connect(`${mcp.url}/mcp/${TOKEN}`);
    const result: any = await client.callTool({
      name: "send_message",
      arguments: { content: "rate-limit-me" },
    });
    assert.ok(!result.isError, JSON.stringify(result));
    await client.close();
  });
});

describe("loadConfig", () => {
  it("requires an auth token unless explicitly disabled", () => {
    assert.throws(() => loadConfig({ DISCORD_BOT_TOKEN: "x" }), /MCP_AUTH_TOKEN/);
    assert.doesNotThrow(() => loadConfig({ DISCORD_BOT_TOKEN: "x", MCP_ALLOW_UNAUTHENTICATED: "true" }));
  });
  it("rejects short auth tokens and bad channel IDs", () => {
    assert.throws(() => loadConfig({ DISCORD_BOT_TOKEN: "x", MCP_AUTH_TOKEN: "short" }), /24/);
    assert.throws(
      () => loadConfig({ DISCORD_BOT_TOKEN: "x", MCP_AUTH_TOKEN: TOKEN, DISCORD_DEFAULT_CHANNEL_ID: "general" }),
      /numeric/,
    );
  });
});
