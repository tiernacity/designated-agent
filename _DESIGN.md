# designated-agent Design

## Vision

designated-agent helps Claude Code (and users) manage design documentation and
agent context for a codebase. While tools like deciduous excel at capturing
work-in-progress decisions and goals, designated-agent focuses on the **current
and intended state** of the codebase itself.

### Core Goals

1. **Help Claude Code find, use, and maintain design documentation** for a
   codebase
2. **Help Claude use specialized sub-agents** when working with specific parts
   of the codebase (packages, modules, directories)
3. **Provide context to sub-agents** when: designing, implementing, and
   reviewing code
4. **Help users inspect and manage** all of the above via Claude Code, informed
   by their codebase's specific needs

### Design Principles

- **Filesystem as repository**: All data stored in files, not a database
- **TOML for structure**: Configuration and spec files use TOML
- **Markdown for agents**: Files used by or generated for agents use markdown
- **Comprehensive help**: CLI provides detailed help so Claude can discover
  functionality
- **Committed to repo**: All designated-agent files are version-controlled for
  visibility and portability
- **Easy migration**: Users can stop using designated-agent without losing their
  documentation

---

## Current Scope: Agent Specs

### Overview

The initial implementation provides a way to define **agent specs** -
configurations that identify parts of the codebase and provide instructions for
sub-agents working with those parts.

### File Structure

```
.designated-agent/
  agents.toml       # List of agent specs
```

### Agent Spec Schema

Each spec in `agents.toml` has:

| Field         | Type     | Description                                                   |
| ------------- | -------- | ------------------------------------------------------------- |
| `name`        | string   | Unique identifier for the spec                                |
| `paths`       | string[] | Pathspecs - files matching any path are relevant to this spec |
| `instruction` | string   | Instructions presented to sub-agents working with this spec   |

Example `agents.toml`:

```toml
[[agents]]
name = "cli"
paths = ["main.ts", "src/commands/**/*.ts"]
instruction = "This agent handles CLI command implementation using Cliffy."

[[agents]]
name = "core"
paths = ["src/core/**/*.ts"]
instruction = "Core business logic. Avoid CLI dependencies."
```

### CLI Commands

| Command                                          | Description                                         |
| ------------------------------------------------ | --------------------------------------------------- |
| `designated-agent init`                          | Create `.designated-agent/agents.toml` (idempotent) |
| `designated-agent list`                          | List all agent specs                                |
| `designated-agent add <name>`                    | Add a new spec by name                              |
| `designated-agent remove <name>`                 | Remove a spec by name                               |
| `designated-agent show <name>`                   | Output the full spec                                |
| `designated-agent instruct <name> [instruction]` | Set instruction (arg or stdin)                      |
| `designated-agent paths <name> [path...]`        | Set paths (multiple args)                           |

#### Input Formats

**`instruct`** accepts the instruction as an argument or reads from stdin for
multi-line:

```bash
designated-agent instruct cli "Handle CLI commands with Cliffy"

# Or multi-line via stdin
designated-agent instruct cli << 'EOF'
Handle CLI command implementation.
Use Cliffy for subcommands.
EOF
```

**`paths`** accepts multiple arguments (like `git add`):

```bash
designated-agent paths cli "src/commands/**/*.ts" "main.ts"
```

---

## Codebase Structure

```
designated-agent/
  main.ts                    # CLI entry point
  deno.json                  # Project config, imports

  src/
    agents.ts                # Core logic: parse, validate, read/write specs
    agents_test.ts           # Unit tests (co-located)

    commands/
      init.ts                # CLI command: init
      list.ts                # CLI command: list
      add.ts                 # CLI command: add
      remove.ts              # CLI command: remove
      show.ts                # CLI command: show
      instruct.ts            # CLI command: instruct
      paths.ts               # CLI command: paths

  tests/
    cli_test.ts              # Integration tests (spawn CLI)
```

### Design Rationale

- **Core logic separated from CLI**: `src/agents.ts` contains pure functions for
  parsing, validating, and manipulating agent specs. This enables fast unit
  testing without process spawning.
- **Thin CLI commands**: Commands in `src/commands/` are thin wrappers that
  handle CLI I/O and call core logic. Less to test at integration level.
- **Co-located unit tests**: `*_test.ts` files next to the code they test.
- **Integration tests in `tests/`**: CLI-level tests that spawn the actual
  process.

---

## Testing

### Dependencies

All from Deno standard library (no external dependencies):

| Import                  | Purpose                                           |
| ----------------------- | ------------------------------------------------- |
| `@std/toml`             | Parse and stringify TOML                          |
| `@std/assert`           | Assertions (`assertEquals`, `assertThrows`, etc.) |
| `@std/testing/snapshot` | Snapshot testing (optional)                       |

### Unit Tests

Co-located with source files. Test core logic directly:

```typescript
// src/agents_test.ts
import { assertEquals } from "@std/assert";
import { addAgent, parseAgentsToml } from "./agents.ts";

Deno.test("addAgent creates spec with empty defaults", () => {
  const specs = addAgent([], "cli");
  assertEquals(specs.length, 1);
  assertEquals(specs[0].name, "cli");
  assertEquals(specs[0].paths, []);
  assertEquals(specs[0].instruction, "");
});
```

### CLI Integration Tests

In `tests/` directory. Spawn CLI and verify behavior:

```typescript
// tests/cli_test.ts
import { assertEquals } from "@std/assert";

Deno.test("init creates agents.toml", async () => {
  const tempDir = await Deno.makeTempDir();
  const cmd = new Deno.Command("deno", {
    args: ["run", "--allow-read", "--allow-write", "main.ts", "init"],
    cwd: tempDir,
  });
  const { code } = await cmd.output();
  assertEquals(code, 0);

  const stat = await Deno.stat(`${tempDir}/.designated-agent/agents.toml`);
  assertEquals(stat.isFile, true);
});
```

### Running Tests

```bash
deno test                    # Run all tests
deno test src/               # Unit tests only
deno test tests/             # Integration tests only
deno test --coverage=cov/    # With coverage
```

---

## Future Considerations

These are not in scope for the current iteration but inform the design:

- **CLAUDE.md integration**: Writing instructions into the user's CLAUDE.md file
- **Slash commands**: Installing slash commands for common operations
- **Markdown templates**: Rendering markdown from TOML data for agent context
- **Sub-agent invocation**: Actually running specialized sub-agents with the
  right context
- **Design documentation**: Managing broader design docs beyond agent specs
