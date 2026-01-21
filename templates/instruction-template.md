# Agent: <%= it.name %>

<% if (it.required_reading.length > 0) { _%>
## REQUIRED READING

**You MUST read the following files before proceeding with any work:**

<% it.required_reading.forEach(function(file) { _%>
- <%= file %>
<% }) %>
Read these files now. They contain essential context, design decisions, and constraints for your task.

---

<% } _%>
## Instruction

<%= it.instruction %>

<% if (it.paths.length > 0) { _%>
## Relevant Paths

<% if (it.paths.length === 1) { _%>
This agent covers: `<%= it.paths[0] %>`
<% } else { _%>
This agent covers the following paths:

<% it.paths.forEach(function(path) { _%>
- `<%= path %>`
<% }) _%>
<% } _%>
<% } _%>
