# Task Tracker

A simple CLI task tracker built with Deno.

## Features

- Add tasks with descriptions and priorities
- List tasks with filtering options
- Mark tasks as complete
- Persistent storage in JSON format

## Development

```bash
deno task dev [command]     # Run in development
deno task test              # Run tests
```

## Usage

```bash
task add "Buy groceries" --priority high
task list
task list --status pending
task complete 1
```
