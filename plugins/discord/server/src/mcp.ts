import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { Config } from "./config.js";
import { DiscordApiError, DiscordClient } from "./discord.js";

const SNOWFLAKE = /^\d{17,20}$/;

/**
 * Build an MCP server exposing the Discord tools. A fresh instance is created
 * per HTTP request (stateless Streamable HTTP), so this must be cheap.
 */
export function createMcpServer(config: Config, discord: DiscordClient): McpServer {
  const server = new McpServer(
    { name: "discord", version: "0.1.0" },
    {
      instructions:
        "Posts messages to Discord through a bot. Call send_message to post. " +
        (config.defaultChannelId
          ? "If no channel_id is given, the configured default channel is used."
          : "A channel_id is required for every message."),
    },
  );

  const allowList = config.allowedChannelIds;
  const channelHint = config.defaultChannelId
    ? `Optional; defaults to the configured channel ${config.defaultChannelId}.`
    : "Required.";
  const allowHint = allowList.size
    ? ` Only these channels are allowed: ${[...allowList].join(", ")}.`
    : "";

  server.registerTool(
    "send_message",
    {
      title: "Send Discord message",
      description:
        "Post a message to a Discord channel (or thread) as the configured bot. " +
        "Supports Discord markdown. Messages over 2000 characters are split into several posts. " +
        "Mentions such as @everyone are not pinged unless the server allows it.",
      inputSchema: {
        content: z
          .string()
          .min(1)
          .max(20_000)
          .describe("The message text. Discord markdown is supported."),
        channel_id: z
          .string()
          .regex(SNOWFLAKE, "Must be a numeric Discord channel ID")
          .optional()
          .describe(
            `ID of the channel or thread to post in (enable Developer Mode in Discord, right-click the channel, Copy Channel ID). ${channelHint}${allowHint}`,
          ),
        reply_to_message_id: z
          .string()
          .regex(SNOWFLAKE, "Must be a numeric Discord message ID")
          .optional()
          .describe("Optional ID of a message in the same channel to reply to."),
        silent: z
          .boolean()
          .optional()
          .describe("If true, post without sending push/desktop notifications."),
      },
      outputSchema: {
        channel_id: z.string(),
        message_ids: z.array(z.string()),
        urls: z.array(z.string()),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ content, channel_id, reply_to_message_id, silent }) => {
      const channelId = channel_id ?? config.defaultChannelId;
      if (!channelId) {
        return toolError("channel_id is required: no default channel is configured on this server.");
      }
      if (allowList.size > 0 && !allowList.has(channelId)) {
        return toolError(
          `Channel ${channelId} is not in this server's allow-list (${[...allowList].join(", ")}).`,
        );
      }

      try {
        const posted = await discord.sendMessage({
          channelId,
          content,
          replyToMessageId: reply_to_message_id,
          silent,
        });
        const result = {
          channel_id: channelId,
          message_ids: posted.map((p) => p.id),
          urls: posted.map((p) => p.url ?? ""),
        };
        const summary =
          posted.length === 1
            ? `Posted message ${posted[0].id} to channel ${channelId}: ${posted[0].url}`
            : `Posted ${posted.length} messages to channel ${channelId}:\n${result.urls.join("\n")}`;
        return {
          content: [{ type: "text", text: summary }],
          structuredContent: result,
        };
      } catch (err) {
        const msg =
          err instanceof DiscordApiError || err instanceof Error ? err.message : String(err);
        return toolError(`Failed to send message: ${msg}`);
      }
    },
  );

  return server;
}

function toolError(text: string) {
  return { isError: true, content: [{ type: "text" as const, text }] };
}
