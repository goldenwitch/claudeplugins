# claudeplugins

A marketplace of Claude plugins.

| Plugin | Description |
| --- | --- |
| [discord](plugins/discord) | Lets Claude post messages to Discord through a bot. It's a self-hosted remote MCP server that you can add as a custom connector. |
| [writing](plugins/writing) | A skill for writing texts that people and agents can rely on, such as READMEs, user journeys, specifications and skills. |
| [publishing](plugins/publishing) | A skill that holds a repository to a short rubric before and after it is made public. |
| [hygiene](plugins/hygiene) | A skill for cleaning up a codebase after feature work: unneeded code, tests that can't fail, files that hold several things, and docs and diagrams that stopped being true. |

## Install in Claude Code

```bash
claude plugin marketplace add goldenwitch/claudeplugins
claude plugin install discord@goldenwitch-plugins
claude plugin install writing@goldenwitch-plugins
claude plugin install publishing@goldenwitch-plugins
claude plugin install hygiene@goldenwitch-plugins
```

The discord plugin's README covers its setup. The publishing plugin uses bash 4, `git`, and `gh` that is signed in. The others
need nothing.
