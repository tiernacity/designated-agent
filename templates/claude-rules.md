# Designated Agent

`designated-agent` manages module-specific agent instructions for this project.
Each module or directory can have its own AGENT.md file with specialized
instructions that Claude should follow when working in that area.

## Getting Help

```bash
designated-agent --help              # List all commands
designated-agent <command> --help    # Help for a specific command
```

## Managing Agents

### List agents

```bash
designated-agent list
```

### Add an agent for a directory

```bash
designated-agent add <directory>                    # Name defaults to directory path
designated-agent add <directory> --name <name>      # Custom name
```

This creates an AGENT.md file in the directory and registers it in agents.toml.

### Remove an agent

```bash
designated-agent remove <name>
```

### View agent details

```bash
designated-agent show <name>
```

### Set paths for an agent

```bash
designated-agent paths <name> <glob-patterns...>
```

Example: `designated-agent paths api "src/api/**" "src/routes/**"`

## Writing Instructions

Use the `instruct` command to write content to an agent's AGENT.md file:

```bash
designated-agent instruct <name> "Your instructions here"
```

Or pipe content from stdin:

```bash
cat instructions.md | designated-agent instruct <name>
```

### What to include in AGENT.md

Good AGENT.md files contain:

- **Purpose**: What this module does and its responsibilities
- **Key files**: Important files to understand before making changes
- **Constraints**: Rules and patterns that must be followed
- **Dependencies**: What this module depends on and what depends on it
- **Testing**: How to test changes to this module
- **Review checklist**: Items to verify before considering work complete

Keep instructions concise but specific. Aim for strong directives, not vague
guidelines.

## Healthcheck

Check for issues with agent configuration:

```bash
designated-agent healthcheck
```

Reports: missing AGENT.md files, empty files, orphan files, oversized files.

## Finding Agents for Code

Before editing, designing, or reviewing code, find relevant agents:

```bash
designated-agent match <file-or-directory-path>
designated-agent match --verbose <path>            # Show match details
```

The most specific agent is listed first (based on path depth).

## Using Task Agents

When working on code that has an associated agent, spawn a Task agent with the
agent's instructions:

```bash
designated-agent agent instruct <name>             # Render instructions
```

Use this output when creating a Task agent prompt:

```
Working on <directory>

<output of: designated-agent agent instruct <name>>

TASK: <specific task description>
```

## Workflow

1. **Before editing code**: Run `designated-agent match <path>` to check for
   agents
2. **If an agent exists**: Spawn a Task agent with the agent's instructions
3. **If no agent exists**: Proceed in the main conversation
4. **When creating new modules**: Consider adding an agent with
   `designated-agent add`
5. **When instructions change**: Update AGENT.md with
   `designated-agent instruct`

## Multiple Matches

If `designated-agent match` returns multiple agents, the first is most specific.
Use that agent for the task. Less specific agents provide broader context if
needed.
