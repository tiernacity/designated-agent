import { Command } from "@cliffy/command";
import { agentInstructCommand } from "./agent/instruct.ts";

export const agentCommand = new Command()
  .name("agent")
  .description("Commands for working with agents")
  .action(function () {
    this.showHelp();
  })
  .command("instruct", agentInstructCommand);
