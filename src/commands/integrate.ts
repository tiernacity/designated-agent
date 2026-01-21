import { Command } from "@cliffy/command";
import { CLAUDE_RULES_FILE, DA_CHECK_COMMAND_FILE } from "../config.ts";
import { initClaudeRulesFile, initDaCheckCommandFile } from "../template.ts";

export const integrateCommand = new Command()
  .name("integrate")
  .description(
    "Add Claude Code integration (rules and slash commands)",
  )
  .option("-u, --update", "Update bundled files even if they exist")
  .action(async ({ update }) => {
    const force = update ?? false;
    const rulesCreated = await initClaudeRulesFile(".", force);
    const commandCreated = await initDaCheckCommandFile(".", force);

    if (rulesCreated) {
      console.log(
        update
          ? `Updated ${CLAUDE_RULES_FILE}`
          : `Created ${CLAUDE_RULES_FILE}`,
      );
    } else {
      console.log(`${CLAUDE_RULES_FILE} already exists`);
    }

    if (commandCreated) {
      console.log(
        update
          ? `Updated ${DA_CHECK_COMMAND_FILE}`
          : `Created ${DA_CHECK_COMMAND_FILE}`,
      );
    } else {
      console.log(`${DA_CHECK_COMMAND_FILE} already exists`);
    }
  });
