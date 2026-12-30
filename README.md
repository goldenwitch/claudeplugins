# claudeplugins

A marketplace of Claude plugins.

| Plugin | Description |
| --- | --- |
| [discord](plugins/discord) | Lets Claude post messages to Discord through a bot. It's a self-hosted remote MCP server that you can add as a custom connector. |
| [writing](plugins/writing) | A skill for writing texts that people and agents can rely on, such as READMEs, user journeys, specifications and skills. |

## Install in Claude Code

```bash
claude plugin marketplace add goldenwitch/claudeplugins
claude plugin install discord@goldenwitch-plugins
claude plugin install writing@goldenwitch-plugins
```

The discord plugin's README covers its setup. The writing plugin needs none.
