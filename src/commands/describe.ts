import { Command } from "@cliffy/command";
import {
  readAgentsFile,
  updateDescription,
  writeAgentsFile,
} from "../agents.ts";

export const describeCommand = new Command()
  .name("describe")
  .description("Set description for an agent (shown in list output)")
  .arguments("<name:string> <description:string>")
  .action(async (_options: void, name: string, description: string) => {
    const specs = await readAgentsFile();
    const updated = updateDescription(specs, name, description);
    await writeAgentsFile(updated);
    console.log(`Updated description for '${name}'`);
  });
