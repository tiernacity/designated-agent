import { Command } from "@cliffy/command";
import { readAgentsFile, removeAgent, writeAgentsFile } from "../agents.ts";

export const removeCommand = new Command()
  .name("remove")
  .description("Remove an agent spec by name")
  .arguments("<name:string>")
  .action(async (_options: void, name: string) => {
    const specs = await readAgentsFile();
    const updated = removeAgent(specs, name);
    await writeAgentsFile(updated);
    console.log(`Removed agent '${name}'`);
  });
