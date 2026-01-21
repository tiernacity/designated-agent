import { Command } from "@cliffy/command";
import { CLAUDE_RULES_FILE } from "../config.ts";
import { initClaudeRulesFile } from "../template.ts";

export const integrateCommand = new Command()
  .name("integrate")
  .description(
    "Add Claude Code integration (.claude/rules/designated-agent.md)",
  )
  .action(async () => {
    const created = await initClaudeRulesFile();

    if (created) {
      console.log(`Created ${CLAUDE_RULES_FILE}`);
    } else {
      console.log(`${CLAUDE_RULES_FILE} already exists`);
    }
  });
