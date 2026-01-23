# Task Tracker

A CLI task tracker application.

## Development

```bash
deno task dev [args]    # Run CLI in development
deno task test          # Run tests
```

## Project Structure

```
src/
  cli/       # Command parsing and user interaction
  core/      # Task CRUD operations and business logic
  utils/     # Shared utilities
main.ts      # Entry point
```

## Code Style

- Use TypeScript with strict mode
- Follow Deno conventions
- Keep functions small and focused
- Handle errors appropriately

## Agent Workflow

This project uses module-specific agents. Run `da list` to see available agents
and when to use each. See `.claude/rules/designated-agent.md` for the workflow.
