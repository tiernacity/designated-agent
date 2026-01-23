import { Command } from "@cliffy/command";
import { listAvailableRoles } from "../../template.ts";

export const agentRolesCommand = new Command()
  .name("roles")
  .description("List available role templates")
  .action(async () => {
    const roles = await listAvailableRoles();

    console.log("Available role templates:\n");
    for (const role of roles) {
      const source = role.source === "custom" ? " [custom]" : "";
      console.log(`  ${role.name}${source}`);
      console.log(`    ${role.description}`);
    }
    console.log("\nUsage: da agent instruct <name> --role <role>");
  });
