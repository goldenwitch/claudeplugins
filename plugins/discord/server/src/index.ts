import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

let config;
try {
  config = loadConfig();
} catch (err) {
  console.error(`Configuration error: ${(err as Error).message}`);
  process.exit(1);
}

if (!config.authToken) {
  console.warn(
    "WARNING: MCP_ALLOW_UNAUTHENTICATED is set. Anyone who can reach this server can post as your bot.",
  );
}

const app = createApp(config);
const httpServer = app.listen(config.port, config.host, () => {
  console.log(`Discord MCP server listening on http://${config.host}:${config.port}/mcp`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    httpServer.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
