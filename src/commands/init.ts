import { Command } from "@cliffy/command";
import { AGENTS_FILE, initAgentsFile } from "../agents.ts";
import { CLAUDE_RULES_FILE, TEMPLATE_FILE } from "../config.ts";
import { initClaudeRulesFile, initTemplateFile } from "../template.ts";

export const initCommand = new Command()
  .name("init")
  .description("Initialize .designated-agent/agents.toml")
  .action(async () => {
    const agentsCreated = await initAgentsFile();
    const templateCreated = await initTemplateFile();
    const claudeRulesCreated = await initClaudeRulesFile();

    if (agentsCreated) {
      console.log(`Created ${AGENTS_FILE}`);
    } else {
      console.log(`${AGENTS_FILE} already exists`);
    }

    if (templateCreated) {
      console.log(`Created ${TEMPLATE_FILE}`);
    } else {
      console.log(`${TEMPLATE_FILE} already exists`);
    }

    if (claudeRulesCreated) {
      console.log(`Created ${CLAUDE_RULES_FILE}`);
    } else {
      console.log(`${CLAUDE_RULES_FILE} already exists`);
    }
  });
