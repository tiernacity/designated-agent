# Evaluation Template Plan

**Goal**: Create a template project that can be used to test designated-agent in
realistic conditions. Fresh Claude sessions can clone the template, follow a
roadmap, and naturally exercise the designated-agent workflow.

**Decision Graph**: Goal #116

## Why This Approach

- **Fresh context**: New session has no knowledge of designated-agent internals
- **Natural workflow**: Session just follows a roadmap like any real project
- **Reproducible**: Same template, consistent baseline for comparisons
- **Evolvable**: Template lives in this repo, updated as designated-agent grows

## Template Structure

```
evaluation/template/
├── CLAUDE.md                 # Project instructions, imports da rules
├── ROADMAP.md                # Features to implement (the test tasks)
├── EVALUATION.md             # Post-completion feedback instructions
├── .designated-agent/
│   ├── agents.toml           # Pre-configured agents
│   ├── roles.toml            # Standard roles
│   └── templates/            # Role templates
├── .claude/
│   └── rules/
│       └── designated-agent.md  # DA workflow rules
├── src/
│   ├── cli/
│   │   └── AGENT.md          # CLI module agent
│   ├── core/
│   │   └── AGENT.md          # Core logic agent
│   └── utils/
│       └── AGENT.md          # Utils agent
├── tests/
├── deno.json                 # Or package.json - simple project config
└── README.md                 # Project description
```

## Template Project: Task Tracker CLI

A simple but realistic project - a CLI task tracker with multiple modules:

### Modules & Agents

1. **cli** (`src/cli/`)
   - Handles command parsing, user interaction
   - Agent focuses on CLI patterns, user experience

2. **core** (`src/core/`)
   - Task CRUD operations, business logic
   - Agent focuses on data integrity, validation

3. **utils** (`src/utils/`)
   - Shared utilities, formatting, file I/O
   - Agent focuses on reusability, error handling

### ROADMAP Features (Test Tasks)

The roadmap should exercise different roles:

1. **Design task** → design role
   - "Design the task storage format and file structure"

2. **Implementation tasks** → implement role
   - "Implement task add command"
   - "Implement task list command with filtering"
   - "Implement task complete command"

3. **Review task** → review-code role
   - "Review the core module for edge cases"

4. **Info task** → info role
   - "Document how the storage system works"

### CLAUDE.md Content

```markdown
# Task Tracker

A simple CLI task tracker.

## Development

Use `deno task dev` to run in development.

## Agent Workflow

This project uses designated-agent for module-specific instructions. See
`.claude/rules/designated-agent.md` for the required workflow.

Before working on any code, check for relevant agents: \`\`\`bash da match
<path> \`\`\`
```

### EVALUATION.md Content

Post-completion instructions asking the session to:

1. Reflect on the designated-agent workflow
2. Evaluate role usefulness
3. Note friction points
4. Provide specific examples
5. Write feedback to a specified location

## Usage Procedure

### Setup (one-time)

```bash
# From designated-agent repo
cp -r evaluation/template /tmp/da-eval-$(date +%s)
cd /tmp/da-eval-*
```

### Running an Evaluation

1. Start fresh Claude session in the copied template directory
2. Tell it: "Please read ROADMAP.md and implement the features"
3. Let it work naturally, answering questions as needed
4. When roadmap complete: "Please read EVALUATION.md and provide feedback"
5. Collect feedback for analysis

### Comparing Versions

To test changes to designated-agent:

1. Install new version: `deno task install`
2. Copy fresh template
3. Run evaluation
4. Compare feedback to previous runs

## Implementation Checklist

- [ ] Create `evaluation/template/` directory structure
- [ ] Write CLAUDE.md with project description
- [ ] Write ROADMAP.md with 4-6 features spanning different roles
- [ ] Write EVALUATION.md with feedback instructions
- [ ] Create .designated-agent/ config (agents.toml, roles.toml, templates/)
- [ ] Copy .claude/rules/designated-agent.md from this repo's templates/
- [ ] Create skeleton src/ structure with AGENT.md files
- [ ] Create minimal deno.json or package.json
- [ ] Write README.md describing the dummy project
- [ ] Test the template with a fresh session
- [ ] Document results and iterate

## Agent Instructions (AGENT.md Content)

### src/cli/AGENT.md

```markdown
You are working on the CLI module for Task Tracker.

Focus on:

- Clean command-line interface patterns
- Helpful error messages for users
- Consistent output formatting

Use Cliffy for command parsing (already configured in deno.json).
```

### src/core/AGENT.md

```markdown
You are working on the core business logic for Task Tracker.

Focus on:

- Data validation and integrity
- Clear function interfaces
- Edge case handling

Tasks are stored as JSON in ~/.tasks/tasks.json
```

### src/utils/AGENT.md

```markdown
You are working on shared utilities for Task Tracker.

Focus on:

- Reusable, well-tested functions
- Clear error handling patterns
- No side effects where possible
```

## Success Criteria

The evaluation template is successful if:

1. A fresh session can follow the roadmap without confusion
2. The session naturally uses designated-agent workflow (match → delegate)
3. The session uses appropriate roles for different task types
4. Post-completion feedback provides actionable insights
5. The template is simple enough to maintain as DA evolves

## Future Enhancements

- Multiple template projects (CLI, API server, library)
- Automated evaluation runner script
- Feedback aggregation across multiple runs
- A/B testing different role configurations
