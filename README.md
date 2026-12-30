# claudeplugins

A marketplace of Claude plugins.

| Plugin | Description |
| --- | --- |
| [discord](plugins/discord) | Lets Claude post messages to Discord through a bot. It's a self-hosted remote MCP server that you can add as a custom connector. |
| [writing](plugins/writing) | Four skills: write user journeys, write technical specifications, edit documents together, and keep skills small. |
| [publishing](plugins/publishing) | A skill that holds a repository to a short rubric before and after it is made public. |

## Install in Claude Code

```bash
claude plugin marketplace add goldenwitch/claudeplugins
claude plugin install discord@goldenwitch-plugins
claude plugin install writing@goldenwitch-plugins
claude plugin install publishing@goldenwitch-plugins
```

The discord plugin's README covers its setup. The others need none.
