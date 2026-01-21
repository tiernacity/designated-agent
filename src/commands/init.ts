import { Command } from "@cliffy/command";
import { AGENTS_FILE, initAgentsFile } from "../agents.ts";
import { TEMPLATE_FILE } from "../config.ts";
import { initTemplateFile } from "../template.ts";

export const initCommand = new Command()
  .name("init")
  .description("Initialize .designated-agent/agents.toml")
  .action(async () => {
    const agentsCreated = await initAgentsFile();
    const templateCreated = await initTemplateFile();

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
  });
