import { Command } from "@cliffy/command";
import { addAgent, readAgentsFile, writeAgentsFile } from "../agents.ts";

export const addCommand = new Command()
  .name("add")
  .description("Add a new agent spec")
  .arguments("<name:string>")
  .action(async (_options: void, name: string) => {
    const specs = await readAgentsFile();
    const updated = addAgent(specs, name);
    await writeAgentsFile(updated);
    console.log(`Added agent '${name}'`);
  });
