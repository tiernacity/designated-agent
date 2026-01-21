import { Command } from "@cliffy/command";

// Read version from deno.json
const denoJson = JSON.parse(await Deno.readTextFile(new URL("./deno.json", import.meta.url)));
const VERSION = denoJson.version;

await new Command()
  .name("designated-agent")
  .version(VERSION)
  .description("CLI tool for managing spec, design and agent files")
  .action(() => {
    console.log(VERSION);
  })
  .parse(Deno.args);
