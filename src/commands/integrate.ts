import { Command } from "@cliffy/command";
import { CLAUDE_RULES_FILE, DA_CHECK_COMMAND_FILE } from "../config.ts";
import { initClaudeRulesFile, initDaCheckCommandFile } from "../template.ts";

export const integrateCommand = new Command()
  .name("integrate")
  .description(
    "Add Claude Code integration (rules and slash commands)",
  )
  .action(async () => {
    const rulesCreated = await initClaudeRulesFile();
    const commandCreated = await initDaCheckCommandFile();

    if (rulesCreated) {
      console.log(`Created ${CLAUDE_RULES_FILE}`);
    } else {
      console.log(`${CLAUDE_RULES_FILE} already exists`);
    }

    if (commandCreated) {
      console.log(`Created ${DA_CHECK_COMMAND_FILE}`);
    } else {
      console.log(`${DA_CHECK_COMMAND_FILE} already exists`);
    }
  });
