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

## Roles

Roles provide specialized prompts tailored to different types of work. Each role
adjusts the agent's focus and output format.

### List available roles

```bash
designated-agent agent roles
```

This shows all configured roles with descriptions of when to use each one.
Review this output to understand what roles are available in this project.

### Using roles

Pass the `--role` flag when spawning task agents:

```bash
designated-agent agent instruct <name> --role <role>
```

### Choosing a role

Match the role to the type of work:

- **Planning or designing** changes? Use a design-focused role
- **Writing or modifying** code? Use an implementation-focused role
- **Reviewing** code or designs? Use a review-focused role
- **Researching** or answering questions? Use an info-focused role
- **General** work? Use the default role

Run `designated-agent agent roles` to see the exact roles and descriptions
configured for this project.

## Workflow (REQUIRED)

**You MUST delegate to Task agents when working on code with an associated
agent.** This keeps module-specific context isolated and the main conversation
clean.

1. **Before editing code**: Run `designated-agent match <path>` to check for
   agents
2. **If an agent exists**: You MUST spawn a Task agent (see below)
3. **If no agent exists**: Proceed in the main conversation
4. **When creating new modules**: Consider adding an agent with
   `designated-agent add`
5. **When instructions change**: Update AGENT.md with
   `designated-agent instruct`

## Spawning Task Agents

**IMPORTANT**: Do NOT run `designated-agent agent instruct` in the main
conversation. The sub-agent retrieves its own instructions to keep module
context out of the main conversation.

When `designated-agent match` returns an agent, spawn a Task agent with this
prompt structure:

```
Run `designated-agent agent instruct <name> --role <role>` and follow the
instructions it outputs.

TASK: <specific task description>
```

Choose the appropriate role based on the task type. If unsure, run
`designated-agent agent roles` first to see available options.

The sub-agent will:

1. Run the command to retrieve its role-specific instructions
2. Follow those instructions while completing the task
3. Return results to the main conversation

## Multiple Matches

If `designated-agent match` returns multiple agents, the first is most specific.
Spawn a Task agent for the most specific agent. If changes span multiple
modules, spawn separate Task agents for each.
