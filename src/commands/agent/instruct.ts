import { Command } from "@cliffy/command";
import { getAgent, readAgentsFile, readInstructionFile } from "../../agents.ts";
import {
  buildTemplateVars,
  readTemplateFile,
  renderTemplate,
} from "../../template.ts";

export const agentInstructCommand = new Command()
  .name("instruct")
  .description("Render agent instruction template for Claude")
  .arguments("<name:string>")
  .action(async (_options, name) => {
    const specs = await readAgentsFile();
    const agent = getAgent(specs, name);
    const instruction = await readInstructionFile(agent.instruction);
    const template = await readTemplateFile();
    const vars = buildTemplateVars(
      agent.name,
      instruction,
      agent.paths,
      agent.required_reading,
    );
    const output = renderTemplate(template, vars);
    console.log(output);
  });
