import { Command } from "@cliffy/command";
import {
  readAgentsFile,
  updateInstruction,
  writeAgentsFile,
} from "../agents.ts";

export const instructCommand = new Command()
  .name("instruct")
  .description("Set instruction for an agent (arg or stdin)")
  .arguments("<name:string> [instruction:string]")
  .action(async (_options: unknown, name: string, instruction?: string) => {
    let finalInstruction: string;

    if (instruction) {
      finalInstruction = instruction;
    } else {
      const decoder = new TextDecoder();
      const input = await Deno.stdin.readable.getReader().read();
      finalInstruction = decoder.decode(input.value).trim();
    }

    const specs = await readAgentsFile();
    const updated = updateInstruction(specs, name, finalInstruction);
    await writeAgentsFile(updated);

    console.log(`Updated instruction for '${name}'`);
  });
