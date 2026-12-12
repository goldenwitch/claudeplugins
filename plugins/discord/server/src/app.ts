import { createHash, timingSafeEqual } from "node:crypto";
import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Express, NextFunction, Request, Response } from "express";
import type { Config } from "./config.js";
import { DiscordClient } from "./discord.js";
import { createMcpServer } from "./mcp.js";

function sameSecret(a: string, b: string): boolean {
  // Hash first so the comparison is constant-time regardless of length.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Build the HTTP app. Endpoints:
 *   GET  /healthz           liveness probe (no auth)
 *   POST /mcp               MCP Streamable HTTP, auth via "Authorization: Bearer <MCP_AUTH_TOKEN>"
 *   POST /mcp/<token>       same, with the secret in the URL path, for clients
 *                           (such as custom connectors) that cannot send headers
 */
export function createApp(config: Config, discord?: DiscordClient): Express {
  const client =
    discord ??
    new DiscordClient({
      token: config.discordBotToken,
      apiBase: config.discordApiBase,
      allowMentions: config.allowMentions,
    });

  const app = createMcpExpressApp({ host: config.host, allowedHosts: config.allowedHosts });
  app.disable("x-powered-by");

  app.get("/healthz", (_req, res) => {
    res.json({ ok: true });
  });

  const authenticate = (req: Request, res: Response, next: NextFunction) => {
    if (!config.authToken) return next(); // MCP_ALLOW_UNAUTHENTICATED

    const pathToken = typeof req.params.token === "string" ? req.params.token : undefined;
    const header = req.get("authorization") ?? "";
    const bearer = /^Bearer\s+(.+)$/i.exec(header)?.[1]?.trim();
    const presented = pathToken ?? bearer;

    if (presented && sameSecret(presented, config.authToken)) return next();

    res
      .status(401)
      .set("WWW-Authenticate", 'Bearer realm="discord-mcp"')
      .json({ jsonrpc: "2.0", error: { code: -32001, message: "Unauthorized" }, id: null });
  };

  const handleMcp = async (req: Request, res: Response) => {
    // Stateless mode: a new server + transport per request. Nothing to clean
    // up between requests and it scales horizontally without sticky sessions.
    const server = createMcpServer(config, client);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    res.on("close", () => {
      void transport.close();
      void server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      console.error("MCP request failed:", err);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: "2.0",
          error: { code: -32603, message: "Internal server error" },
          id: null,
        });
      }
    }
  };

  const methodNotAllowed = (_req: Request, res: Response) => {
    res
      .status(405)
      .set("Allow", "POST")
      .json({
        jsonrpc: "2.0",
        error: { code: -32000, message: "Method not allowed (stateless server: use POST)." },
        id: null,
      });
  };

  for (const path of ["/mcp", "/mcp/:token"]) {
    app.post(path, authenticate, handleMcp);
    app.get(path, authenticate, methodNotAllowed);
    app.delete(path, authenticate, methodNotAllowed);
  }

  return app;
}
