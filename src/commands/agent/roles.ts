import { Command } from "@cliffy/command";
import { listAvailableRoles } from "../../template.ts";

export const agentRolesCommand = new Command()
  .name("roles")
  .description("List available role templates")
  .action(async () => {
    const roles = await listAvailableRoles();

    console.log("Available roles:\n");
    for (const role of roles) {
      console.log(`  ${role.name}`);
      console.log(`    ${role.description}`);
      console.log(`    template: ${role.template}`);
    }
    console.log("\nUsage: da agent instruct <name> --role <role>");
  });
