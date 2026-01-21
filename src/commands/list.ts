import { Command } from "@cliffy/command";
import { readAgentsFile } from "../agents.ts";

export const listCommand = new Command()
  .name("list")
  .description("List all agent specs")
  .action(async () => {
    const agents = await readAgentsFile();
    if (agents.length === 0) {
      console.log("No agents defined");
      return;
    }
    for (const agent of agents) {
      console.log(agent.name);
    }
  });
