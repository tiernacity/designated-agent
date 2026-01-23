import { Command } from "@cliffy/command";
import { AGENTS_FILE, initAgentsFile } from "../agents.ts";
import { ROLES_FILE, TEMPLATES_DIR } from "../config.ts";
import { initRolesFile, initTemplatesDirectory } from "../template.ts";

export const initCommand = new Command()
  .name("init")
  .description(
    "Initialize .designated-agent directory with agents.toml, roles.toml, and templates",
  )
  .option("-u, --update", "Update bundled files even if they exist")
  .action(async ({ update }) => {
    const force = update ?? false;

    const agentsCreated = await initAgentsFile();
    const rolesCreated = await initRolesFile(".", force);
    const templates = await initTemplatesDirectory(".", force);

    if (agentsCreated) {
      console.log(`Created ${AGENTS_FILE}`);
    } else {
      console.log(`${AGENTS_FILE} already exists`);
    }

    if (rolesCreated) {
      const verb = update ? "Updated" : "Created";
      console.log(`${verb} ${ROLES_FILE}`);
    } else {
      console.log(`${ROLES_FILE} already exists`);
    }

    if (templates.created.length > 0) {
      const verb = update ? "Updated" : "Created";
      console.log(
        `${verb} ${TEMPLATES_DIR}/ with ${templates.created.length} templates`,
      );
    }
    if (templates.skipped.length > 0 && templates.created.length === 0) {
      console.log(`${TEMPLATES_DIR}/ already exists with all templates`);
    }
  });
