import { Command } from "@cliffy/command";
import { AGENTS_FILE, initAgentsFile } from "../agents.ts";
import { TEMPLATES_DIR } from "../config.ts";
import { initTemplatesDirectory } from "../template.ts";

export const initCommand = new Command()
  .name("init")
  .description(
    "Initialize .designated-agent directory with agents.toml and role templates",
  )
  .option("-u, --update", "Update bundled templates even if they exist")
  .action(async ({ update }) => {
    const agentsCreated = await initAgentsFile();
    const templates = await initTemplatesDirectory(".", update ?? false);

    if (agentsCreated) {
      console.log(`Created ${AGENTS_FILE}`);
    } else {
      console.log(`${AGENTS_FILE} already exists`);
    }

    if (templates.created.length > 0) {
      const verb = update ? "Updated" : "Created";
      console.log(
        `${verb} ${TEMPLATES_DIR}/ with ${templates.created.length} role templates`,
      );
    }
    if (templates.skipped.length > 0 && templates.created.length === 0) {
      console.log(`${TEMPLATES_DIR}/ already exists with all templates`);
    }
  });
