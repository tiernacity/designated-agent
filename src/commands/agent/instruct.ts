import { Command } from "@cliffy/command";
import { getAgent, readAgentsFile, readInstructionFile } from "../../agents.ts";
import { DEFAULT_ROLE } from "../../config.ts";
import {
  buildTemplateVars,
  readRoleTemplate,
  renderTemplate,
} from "../../template.ts";

export const agentInstructCommand = new Command()
  .name("instruct")
  .description("Render agent instruction template for Claude")
  .arguments("<name:string>")
  .option(
    "-r, --role <role:string>",
    "Role template to use",
    { default: DEFAULT_ROLE },
  )
  .action(async ({ role }, name) => {
    const specs = await readAgentsFile();
    const agent = getAgent(specs, name);
    const instruction = await readInstructionFile(agent.instruction);
    const template = await readRoleTemplate(role);
    const vars = buildTemplateVars(
      agent.name,
      instruction,
      agent.paths,
      agent.required_reading,
    );
    const output = renderTemplate(template, vars);
    console.log(output);
  });
