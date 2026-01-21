import { Command } from "@cliffy/command";
import { getAgent, readAgentsFile } from "../agents.ts";

export const instructCommand = new Command()
  .name("instruct")
  .description("Write instruction content to an agent's AGENT.md file")
  .arguments("<name:string> [content:string]")
  .action(async (_options: unknown, name: string, content?: string) => {
    const specs = await readAgentsFile();
    const agent = getAgent(specs, name);

    let finalContent: string;

    if (content) {
      finalContent = content;
    } else {
      // Read from stdin
      const decoder = new TextDecoder();
      const input = await Deno.stdin.readable.getReader().read();
      finalContent = decoder.decode(input.value).trim();
    }

    // Write content to the instruction file
    await Deno.writeTextFile(agent.instruction, finalContent);

    console.log(`Updated ${agent.instruction}`);
  });
