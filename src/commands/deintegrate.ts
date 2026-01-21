import { Command } from "@cliffy/command";
import { CLAUDE_RULES_FILE } from "../config.ts";
import { removeClaudeRulesFile } from "../template.ts";

export const deintegrateCommand = new Command()
  .name("deintegrate")
  .description(
    "Remove Claude Code integration (.claude/rules/designated-agent.md)",
  )
  .action(async () => {
    const removed = await removeClaudeRulesFile();

    if (removed) {
      console.log(`Removed ${CLAUDE_RULES_FILE}`);
    } else {
      console.log(`${CLAUDE_RULES_FILE} does not exist`);
    }
  });
