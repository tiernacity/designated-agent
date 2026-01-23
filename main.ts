import { Command } from "@cliffy/command";
import { initCommand } from "./src/commands/init.ts";
import { listCommand } from "./src/commands/list.ts";
import { addCommand } from "./src/commands/add.ts";
import { removeCommand } from "./src/commands/remove.ts";
import { showCommand } from "./src/commands/show.ts";
import { instructCommand } from "./src/commands/instruct.ts";
import { pathsCommand } from "./src/commands/paths.ts";
import { describeCommand } from "./src/commands/describe.ts";
import { readingCommand } from "./src/commands/reading.ts";
import { healthcheckCommand } from "./src/commands/healthcheck.ts";
import { agentCommand } from "./src/commands/agent.ts";
import { matchCommand } from "./src/commands/match.ts";
import { integrateCommand } from "./src/commands/integrate.ts";
import { deintegrateCommand } from "./src/commands/deintegrate.ts";

// Read version from deno.json
const denoJson = JSON.parse(
  await Deno.readTextFile(new URL("./deno.json", import.meta.url)),
);
const VERSION = denoJson.version;

const cli = new Command()
  .name("designated-agent")
  .version(VERSION)
  .description("CLI tool for managing spec, design and agent files")
  .action(() => {
    console.log(VERSION);
  })
  .command("init", initCommand)
  .command("list", listCommand)
  .command("add", addCommand)
  .command("remove", removeCommand)
  .command("show", showCommand)
  .command("instruct", instructCommand)
  .command("paths", pathsCommand)
  .command("describe", describeCommand)
  .command("reading", readingCommand)
  .command("healthcheck", healthcheckCommand)
  .command("agent", agentCommand)
  .command("match", matchCommand)
  .command("integrate", integrateCommand)
  .command("deintegrate", deintegrateCommand);

try {
  await cli.parse(Deno.args);
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`error: ${message}`);
  Deno.exit(1);
}
