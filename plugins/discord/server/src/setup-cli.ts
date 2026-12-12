/**
 * Interactive one-time setup. Run from plugins/discord/server:
 *
 *   npm run setup            full setup: checks the bot token, lists channels, writes .env
 *   npm run setup -- invite  just print the bot invite link (no token needed)
 *
 * The bot token is read from DISCORD_BOT_TOKEN if set, otherwise prompted for
 * with hidden input. It is only ever sent to discord.com and written to the
 * local, git-ignored .env file.
 */
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { DEFAULT_APPLICATION_ID, SetupApi, generateAuthToken, inviteUrl, renderEnv } from "./setup.js";

const ENV_PATH = fileURLToPath(new URL("../.env", import.meta.url));
const applicationId = process.env.DISCORD_APPLICATION_ID?.trim() || DEFAULT_APPLICATION_ID;

// One readline for the whole run. Lines are queued so answers piped in ahead
// of the prompts (e.g. `printf '1\n' | npm run setup`) are not lost.
let muted = false;
const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: !!process.stdin.isTTY });
const rlOut = rl as unknown as { _writeToOutput: (s: string) => void };
const writeOut = rlOut._writeToOutput.bind(rl);
rlOut._writeToOutput = (s: string) => {
  if (!muted) writeOut(s); // echo nothing while a secret is typed
};
const queued: string[] = [];
const waiting: ((line: string | undefined) => void)[] = [];
let inputClosed = false;
rl.on("line", (line) => (waiting.length ? waiting.shift()!(line) : queued.push(line)));
rl.on("close", () => {
  inputClosed = true;
  while (waiting.length) waiting.shift()!(undefined);
});

async function ask(question: string, hidden = false): Promise<string> {
  process.stdout.write(question);
  muted = hidden;
  const line =
    queued.length > 0
      ? queued.shift()
      : inputClosed
        ? undefined
        : await new Promise<string | undefined>((resolve) => waiting.push(resolve));
  muted = false;
  if (hidden || !process.stdin.isTTY) process.stdout.write("\n");
  if (line === undefined) throw new Error("Input ended before setup finished.");
  return line.trim();
}

function readExistingEnv(): Record<string, string> {
  if (!existsSync(ENV_PATH)) return {};
  const out: Record<string, string> = {};
  for (const line of readFileSync(ENV_PATH, "utf8").split("\n")) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

async function main() {
  const invite = inviteUrl(applicationId);
  if (process.argv[2] === "invite") {
    console.log(invite);
    return;
  }

  console.log("Discord MCP server setup\n");
  const existing = readExistingEnv();
  const token =
    process.env.DISCORD_BOT_TOKEN?.trim() ||
    existing.DISCORD_BOT_TOKEN ||
    (await ask("Bot token (Developer Portal → your app → Bot → Reset Token; input hidden): ", true));
  if (!token) throw new Error("No bot token given.");

  const api = new SetupApi(token, process.env.DISCORD_API_BASE?.trim() || undefined);
  const me = await api.identify();
  console.log(`✓ Token is valid: bot "${me.username}" (application ${me.applicationId})`);
  if (me.applicationId !== applicationId) {
    console.warn(`! This token belongs to application ${me.applicationId}, not ${applicationId}.`);
  }

  let guilds = await api.listChannels();
  while (guilds.length === 0) {
    console.log("\nThe bot isn't in any server yet. Open this link, pick your server and click Authorize:");
    console.log(`  ${inviteUrl(me.applicationId)}`);
    await ask("Press Enter once the bot has joined… ");
    guilds = await api.listChannels();
  }

  const all: { id: string; label: string }[] = [];
  console.log("\nChannels the bot can see:");
  for (const g of guilds) {
    console.log(`  ${g.guildName}`);
    for (const c of g.channels) {
      all.push({ id: c.id, label: `${g.guildName} #${c.name}` });
      console.log(`    [${all.length}] #${c.name}${c.type === "announcement" ? " (announcement)" : ""}  ${c.id}`);
    }
  }
  if (all.length === 0) throw new Error("No text channels found in the bot's servers.");

  const pick = (s: string) =>
    s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => {
        const c = all[Number(x) - 1];
        if (!c) throw new Error(`Not a channel number: ${x}`);
        return c;
      });

  const defaultChoice = pick((await ask("\nDefault channel number: ")) || "1")[0];
  const allowedAnswer = await ask(
    "Channels Claude may post to (comma-separated numbers; Enter = only the default): ",
  );
  const allowed = allowedAnswer ? pick(allowedAnswer) : [defaultChoice];
  if (!allowed.some((c) => c.id === defaultChoice.id)) allowed.unshift(defaultChoice);

  const authToken = existing.MCP_AUTH_TOKEN || generateAuthToken();
  const env = {
    DISCORD_BOT_TOKEN: token,
    MCP_AUTH_TOKEN: authToken,
    DISCORD_DEFAULT_CHANNEL_ID: defaultChoice.id,
    DISCORD_ALLOWED_CHANNEL_IDS: allowed.map((c) => c.id).join(","),
    DISCORD_ALLOW_MENTIONS: existing.DISCORD_ALLOW_MENTIONS ?? "false",
    DISCORD_APPLICATION_ID: me.applicationId,
  };
  writeFileSync(ENV_PATH, renderEnv(env), { mode: 0o600 });
  chmodSync(ENV_PATH, 0o600);

  console.log(`\n✓ Wrote ${ENV_PATH} (git-ignored, readable only by you).`);
  console.log(`  Default channel: ${defaultChoice.label}`);
  console.log(`  Allowed:         ${allowed.map((c) => c.label).join(", ")}`);
  console.log("\nNext steps:");
  console.log("  • Test locally:   npm run build && npm run start:env");
  console.log("  • Deploy:         see plugins/discord/DEPLOY.md (scripts/deploy-fly.sh copies .env into Fly secrets)");
  console.log("  • Connector URL:  https://<your-host>/mcp/<MCP_AUTH_TOKEN from .env>");
}

main()
  .then(() => rl.close())
  .catch((err) => {
    console.error(`\n✗ ${(err as Error).message}`);
    process.exit(1);
  });
