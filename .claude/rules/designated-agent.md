# Designated Agent Integration

This project uses `designated-agent` to manage module-specific agent
instructions.

## When to Check for Agents

Before editing, designing, or reviewing code, check if there's a specialized
agent:

```bash
da match <file-or-directory-path>
```

If a match is found, the most specific agent is listed first. Use
`da show <name>` to see details.

## Workflow

1. **Identify the scope** - what files will be touched?
2. **Check for agents** - `da match <path>` for each major path
3. **If agents exist** - spawn a Task agent with the agent's instructions
4. **If no agents** - proceed normally in the main conversation

## Key Commands

| Command                    | Purpose                                      |
| -------------------------- | -------------------------------------------- |
| `da list`                  | List all agents                              |
| `da match <path>`          | Find agents for a path (most specific first) |
| `da match -v <path>`       | Show match details (specificity, patterns)   |
| `da show <name>`           | Show agent details                           |
| `da agent instruct <name>` | Render instructions for a Task agent         |

## Using Task Agents

When an agent matches, spawn a Task agent with its instructions:

```
Working on <directory>

<output of: da agent instruct <name>>

TASK: <specific task description>
```

The agent's AGENT.md file contains:

- Strong directives for the module
- Key files to understand
- Constraints and patterns
- Review checklist

## Multiple Matches

If `da match` returns multiple agents (e.g., both `core` and `commands`), the
first one is most specific. Use that agent for the task. The others provide
broader context if needed.

## No Match

If `da match` returns empty, there are no specialized instructions. Proceed with
the task in the main conversation.
