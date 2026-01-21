import { Command } from "@cliffy/command";
import { CLAUDE_RULES_FILE, DA_CHECK_COMMAND_FILE } from "../config.ts";
import {
  removeClaudeRulesFile,
  removeDaCheckCommandFile,
} from "../template.ts";

export const deintegrateCommand = new Command()
  .name("deintegrate")
  .description(
    "Remove Claude Code integration (rules and slash commands)",
  )
  .action(async () => {
    const rulesRemoved = await removeClaudeRulesFile();
    const commandRemoved = await removeDaCheckCommandFile();

    if (rulesRemoved) {
      console.log(`Removed ${CLAUDE_RULES_FILE}`);
    } else {
      console.log(`${CLAUDE_RULES_FILE} does not exist`);
    }

    if (commandRemoved) {
      console.log(`Removed ${DA_CHECK_COMMAND_FILE}`);
    } else {
      console.log(`${DA_CHECK_COMMAND_FILE} does not exist`);
    }
  });
