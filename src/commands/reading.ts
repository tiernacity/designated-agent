import { Command } from "@cliffy/command";
import {
  readAgentsFile,
  updateReadingList,
  writeAgentsFile,
} from "../agents.ts";

export const readingCommand = new Command()
  .name("reading")
  .description("Set required reading files for an agent")
  .arguments("<name:string> [...files:string]")
  .action(async (_options: void, name: string, ...files: string[]) => {
    const specs = await readAgentsFile();
    const updated = updateReadingList(specs, name, files ?? []);
    await writeAgentsFile(updated);
    if (files && files.length > 0) {
      console.log(`Updated required reading for '${name}':`);
      for (const file of files) {
        console.log(`  ${file}`);
      }
    } else {
      console.log(`Cleared required reading for '${name}'`);
    }
  });
