import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BOT_PERMISSIONS, SetupApi, generateAuthToken, inviteUrl, renderEnv } from "../src/setup.js";
import { loadConfig } from "../src/config.js";

function fakeFetch(routes: Record<string, unknown>, status = 200): typeof fetch {
  return (async (url: string | URL) => {
    const path = String(url).replace("https://discord.test/api/v10", "");
    if (!(path in routes)) return new Response("{}", { status: 404 });
    return new Response(JSON.stringify(routes[path]), { status });
  }) as typeof fetch;
}

describe("setup helpers", () => {
  it("builds the invite link for the app with the needed permissions", () => {
    assert.equal(BOT_PERMISSIONS, 274877975552n);
    const url = new URL(inviteUrl("1330110506975100928"));
    assert.equal(url.origin + url.pathname, "https://discord.com/oauth2/authorize");
    assert.equal(url.searchParams.get("client_id"), "1330110506975100928");
    assert.equal(url.searchParams.get("scope"), "bot");
    assert.equal(url.searchParams.get("permissions"), "274877975552");
  });

  it("generates auth tokens the server accepts", () => {
    const t = generateAuthToken();
    assert.match(t, /^[0-9a-f]{64}$/);
    assert.doesNotThrow(() => loadConfig({ DISCORD_BOT_TOKEN: "x", MCP_AUTH_TOKEN: t }));
  });

  it("identifies the bot and lists text channels in order", async () => {
    const api = new SetupApi(
      "tok",
      "https://discord.test/api/v10",
      fakeFetch({
        "/users/@me": { id: "1", username: "claude-bot", bot: true },
        "/oauth2/applications/@me": { id: "1330110506975100928" },
        "/users/@me/guilds": [{ id: "9", name: "Home" }],
        "/guilds/9/channels": [
          { id: "12", name: "news", type: 5, position: 2 },
          { id: "10", name: "voice", type: 2, position: 0 },
          { id: "11", name: "general", type: 0, position: 1 },
        ],
      }),
    );
    assert.deepEqual(await api.identify(), {
      userId: "1",
      username: "claude-bot",
      applicationId: "1330110506975100928",
    });
    const [home] = await api.listChannels();
    assert.deepEqual(home.channels.map((c) => c.name), ["general", "news"]);
  });

  it("explains a rejected token", async () => {
    const api = new SetupApi("bad", "https://discord.test/api/v10", fakeFetch({ "/users/@me": {} }, 401));
    await assert.rejects(api.identify(), /rejected the bot token/);
  });

  it("renders .env and refuses newline injection", () => {
    assert.equal(renderEnv({ A: "1", B: undefined }).split("\n")[1], "A=1");
    assert.throws(() => renderEnv({ A: "1\nB=2" }), /newline/);
  });
});
