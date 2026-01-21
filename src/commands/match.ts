import { Command } from "@cliffy/command";
import { matchAgents, readAgentsFile } from "../agents.ts";

export const matchCommand = new Command()
  .name("match")
  .description("Find agents matching a file or directory path")
  .arguments("<path:string>")
  .option("-v, --verbose", "Show instruction path and matched pattern")
  .action(async (options, path: string) => {
    const specs = await readAgentsFile();
    const results = matchAgents(specs, path);

    if (results.length === 0) {
      console.log(`No matching agent for ${path}`);
      return;
    }

    if (options.verbose) {
      for (const result of results) {
        console.log(
          `${result.agent.name} (specificity: ${result.specificity})`,
        );
        console.log(`  instruction: ${result.agent.instruction}`);
        console.log(`  matched: ${result.matchedPattern}`);
      }
    } else {
      for (const result of results) {
        console.log(result.agent.name);
      }
    }
  });
