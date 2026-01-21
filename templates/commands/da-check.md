# Designated Agent Healthcheck

Run the designated-agent healthcheck and act on any issues found.

## Instructions

1. Run the healthcheck command:

```bash
designated-agent healthcheck --agent-guidance
```

2. Follow the guidance in the output:
   - **ERRORS**: Stop and help the user fix these immediately
   - **WARNINGS**: Warn the user and offer to help address them
   - **INFO**: Inform the user and ask if they want to take action

3. After addressing any issues, re-run the healthcheck to verify fixes.

4. When all issues are resolved, report: "The designated agent system is
   healthy."
