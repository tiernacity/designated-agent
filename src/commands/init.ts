import { Command } from "@cliffy/command";
import { AGENTS_FILE, initAgentsFile } from "../agents.ts";
import { TEMPLATE_FILE } from "../config.ts";
import { initTemplateFile } from "../template.ts";

export const initCommand = new Command()
  .name("init")
  .description("Initialize .designated-agent/agents.toml")
  .option("-u, --update", "Update bundled files even if they exist")
  .action(async ({ update }) => {
    const agentsCreated = await initAgentsFile();
    const templateCreated = await initTemplateFile(".", update ?? false);

    if (agentsCreated) {
      console.log(`Created ${AGENTS_FILE}`);
    } else {
      console.log(`${AGENTS_FILE} already exists`);
    }

    if (templateCreated) {
      console.log(
        update ? `Updated ${TEMPLATE_FILE}` : `Created ${TEMPLATE_FILE}`,
      );
    } else {
      console.log(`${TEMPLATE_FILE} already exists`);
    }
  });
