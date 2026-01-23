# Designated Agent

`designated-agent` manages module-specific agent instructions. Each directory
can have its own AGENT.md file with specialized instructions for that area.

## Managing Agents

```bash
designated-agent list                               # List all agents
designated-agent add <dir>                          # Add agent (name defaults to path)
designated-agent add <dir> --name <name>            # Add with custom name
designated-agent remove <name>                      # Remove an agent
designated-agent show <name>                        # View agent details
designated-agent paths <name> <globs...>            # Set path patterns
designated-agent describe <name> "description"      # Set agent description
```

Adding creates an AGENT.md file in the directory and registers it in agents.toml.

## Writing Instructions

```bash
designated-agent instruct <name> "Your instructions"
cat instructions.md | designated-agent instruct <name>
```

### AGENT.md Content

Include:

- **Purpose**: What this module does
- **Key files**: Important files to understand before making changes
- **Constraints**: Rules and patterns that must be followed
- **Dependencies**: What this module depends on and what depends on it
- **Testing**: How to test changes
- **Review checklist**: Items to verify before considering work complete

Keep instructions concise but specific. Use strong directives, not vague guidelines.

## Healthcheck

```bash
designated-agent healthcheck
```

Reports: missing AGENT.md files, empty files, orphan files, oversized files.

## Roles

Roles provide specialized prompts for different work types.

```bash
designated-agent agent roles                        # List available roles
designated-agent agent instruct <name> --role <role>
```

Match role to work type:

- **Planning/designing** → design role
- **Writing/modifying code** → implement role
- **Reviewing code** → review-code role
- **Reviewing designs** → review-design role
- **Researching** → info role
- **General** → default role

## Workflow (REQUIRED)

**Delegate to Task agents for non-trivial work on code with an associated agent.**

### When to delegate

- **Delegate**: Features, refactoring, bug fixes, design, reviews
- **Skip**: Trivial fixes (typos, single-line changes, formatting)

### Steps

1. Run `designated-agent list` to see available agents and what they cover
2. If the work involves a module with an agent and is non-trivial: spawn Task agent
3. If no agent or trivial change: proceed in main conversation
4. For new modules: consider `designated-agent add`
5. When instructions change: update with `designated-agent instruct`

## Spawning Task Agents

**Do NOT run `designated-agent agent instruct` in the main conversation.** The
sub-agent retrieves its own instructions to keep module context isolated.

When spawning a Task agent for module work:

```
Run `designated-agent agent instruct <name> --role <role>` and follow the
instructions it outputs.

TASK: <specific task description>
```

## Multiple Modules

For changes spanning modules, spawn separate Task agents for each module to
keep context isolated.
