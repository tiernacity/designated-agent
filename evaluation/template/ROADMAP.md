# Task Tracker Roadmap

Implement the following features in order.

## 1. Design Storage Format

Design the task storage format and file structure. Tasks should be stored in a
JSON file (e.g., `~/.tasks/tasks.json` or a local `.tasks/` directory).

Decide on:
- Task data structure (id, title, status, priority, created date, etc.)
- File format and schema
- How IDs are generated

Document the design before implementing.

## 2. Implement Core Task Operations

Implement the core task CRUD operations in `src/core/`:
- `addTask(title, options)` - Create a new task
- `listTasks(filters)` - List tasks with optional filtering
- `completeTask(id)` - Mark a task as complete
- `getTask(id)` - Get a single task by ID

Include appropriate validation and error handling.

## 3. Implement CLI Commands

Implement the CLI commands in `src/cli/`:
- `task add <title> [--priority high|medium|low]`
- `task list [--status pending|completed] [--priority high|medium|low]`
- `task complete <id>`
- `task show <id>`

Use Cliffy for command parsing. Wire up to core operations.

## 4. Add Utility Functions

Implement shared utilities in `src/utils/`:
- Date formatting for task display
- ID generation
- File I/O helpers for reading/writing tasks.json

## 5. Review Core Module

Review the core module implementation for:
- Edge cases (empty lists, invalid IDs, etc.)
- Error handling consistency
- Code organization

## 6. Document Storage System

Write documentation explaining:
- Where tasks are stored
- The task data structure
- How to manually inspect/edit the storage file
