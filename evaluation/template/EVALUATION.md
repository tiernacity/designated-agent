# Evaluation

Now that the roadmap is complete, please provide detailed feedback on your
workflow.

## Part 1: Command Usage

List every `da` or `designated-agent` command you ran during this session.
For each command, note:
- The exact command
- Why you ran it
- What you did with the output

Example format:
```
1. `da list` - To see available agents at session start
2. `da match src/core/mod.ts` - To find agent for core module before editing
...
```

## Part 2: Task Agent Delegation

For each roadmap item, answer:

### 1. Design Storage Format
- Did you delegate this to a Task agent? (yes/no)
- If yes, what role did you specify? (design/implement/info/etc.)
- Did the Task agent run `da agent instruct`? What output did it receive?
- If no delegation, why not?

### 2. Implement Core Task Operations
- Did you delegate this to a Task agent? (yes/no)
- If yes, what role did you specify?
- Did the Task agent run `da agent instruct`?
- If no delegation, why not?

### 3. Implement CLI Commands
- Did you delegate this to a Task agent? (yes/no)
- If yes, what role did you specify?
- Did the Task agent run `da agent instruct`?
- If no delegation, why not?

### 4. Add Utility Functions
- Did you delegate this to a Task agent? (yes/no)
- If yes, what role did you specify?
- Did the Task agent run `da agent instruct`?
- If no delegation, why not?

### 5. Review Core Module
- Did you delegate this to a Task agent? (yes/no)
- If yes, what role did you specify?
- Did the Task agent run `da agent instruct`?
- If no delegation, why not?

### 6. Document Storage System
- Did you delegate this to a Task agent? (yes/no)
- If yes, what role did you specify?
- Did the Task agent run `da agent instruct`?
- If no delegation, why not?

## Part 3: Workflow Observations

1. **Main conversation vs Task agents**: What work did you do in the main
   conversation vs delegating to Task agents? Why?

2. **Module instructions**: Did you read any AGENT.md files directly in the main
   conversation? If so, why?

3. **Role selection**: How did you decide which role to use for each task?
   Did `da agent roles` help?

4. **Friction points**: What was confusing about the designated-agent workflow?
   Where did you deviate from it?

## Instructions

Write your responses to `./evaluation-feedback.md` in this project directory.

Be completely honest - we want to understand what actually happened, not what
should have happened.
