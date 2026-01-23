# Utils Module

You are working on shared utilities for Task Tracker.

## Responsibilities

- Reusable helper functions used by both CLI and core modules
- File I/O utilities
- Formatting helpers

## Coding Guidelines

- Pure functions where possible (no side effects)
- Do not import from cli or core modules (utils should be dependency-free)
- Keep functions small and focused
- Prefer explicit error returns over throwing

## Testing

Utils should be thoroughly tested since other modules depend on them.
