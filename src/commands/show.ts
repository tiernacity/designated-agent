import { Command } from "@cliffy/command";
import { getAgent, readAgentsFile } from "../agents.ts";

export const showCommand = new Command()
  .name("show")
  .description("Show an agent spec")
  .arguments("<name:string>")
  .action(async (_options: void, name: string) => {
    const specs = await readAgentsFile();
    const agent = getAgent(specs, name);

    console.log(`Name: ${agent.name}`);
    console.log(
      `Paths: ${agent.paths.length > 0 ? agent.paths.join(", ") : "(none)"}`,
    );
    console.log(`Instruction: ${agent.instruction || "(none)"}`);
  });
