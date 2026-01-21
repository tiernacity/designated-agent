import { Command } from "@cliffy/command";
import { getAgent, readAgentsFile } from "../agents.ts";

export const showCommand = new Command()
  .name("show")
  .description("Show an agent spec by name")
  .arguments("<name:string>")
  .action(async (_options: void, name: string) => {
    const specs = await readAgentsFile();
    const agent = getAgent(specs, name);

    console.log(`Name: ${agent.name}`);
    console.log(`Instruction: ${agent.instruction}`);
    console.log(
      `Paths: ${agent.paths.length > 0 ? agent.paths.join(", ") : "(none)"}`,
    );
    console.log(
      `Required Reading: ${
        agent.required_reading.length > 0
          ? agent.required_reading.join(", ")
          : "(none)"
      }`,
    );
  });
