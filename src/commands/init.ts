import { Command } from "@cliffy/command";
import { AGENTS_FILE, initAgentsFile } from "../agents.ts";

export const initCommand = new Command()
  .name("init")
  .description("Initialize .designated-agent/agents.toml")
  .action(async () => {
    const created = await initAgentsFile();
    if (created) {
      console.log(`Created ${AGENTS_FILE}`);
    } else {
      console.log(`${AGENTS_FILE} already exists`);
    }
  });
