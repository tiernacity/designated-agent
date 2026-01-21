import { Command } from "@cliffy/command";
import { readAgentsFile, updatePaths, writeAgentsFile } from "../agents.ts";

export const pathsCommand = new Command()
  .name("paths")
  .description("Set paths for an agent")
  .arguments("<name:string> [...paths:string]")
  .action(async (_options: void, name: string, ...paths: string[]) => {
    const specs = await readAgentsFile();
    const updated = updatePaths(specs, name, paths ?? []);
    await writeAgentsFile(updated);
    console.log(`Updated paths for '${name}'`);
  });
