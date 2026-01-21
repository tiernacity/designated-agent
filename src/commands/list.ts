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
      // Extract directory from instruction path (remove /AGENT.md)
      const dir = agent.instruction.replace(/\/AGENT\.md$/, "/");
      const readingCount = agent.required_reading.length;
      const readingSuffix = readingCount > 0
        ? ` (${readingCount} required reading)`
        : "";
      console.log(`${agent.name} [${dir}]${readingSuffix}`);
    }
  });
