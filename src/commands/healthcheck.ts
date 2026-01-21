import { Command } from "@cliffy/command";
import {
  healthcheck,
  type HealthcheckIssue,
  readAgentsFile,
} from "../agents.ts";
import { MAX_INSTRUCTION_CHARS } from "../config.ts";

function formatIssuesList(issues: HealthcheckIssue[]): string {
  const lines: string[] = [];

  const missingFiles = issues.filter((i) => i.type === "missing_file");
  const emptyFiles = issues.filter((i) => i.type === "empty_file");
  const orphanFiles = issues.filter((i) => i.type === "orphan_file");
  const oversizedFiles = issues.filter((i) => i.type === "oversized_file");

  if (missingFiles.length > 0) {
    lines.push("Missing instruction files:");
    for (const issue of missingFiles) {
      lines.push(`  ${issue.path}`);
    }
  }

  if (emptyFiles.length > 0) {
    lines.push("Empty instruction files:");
    for (const issue of emptyFiles) {
      lines.push(`  ${issue.path}`);
    }
  }

  if (oversizedFiles.length > 0) {
    lines.push(
      `Oversized instruction files (>${MAX_INSTRUCTION_CHARS} chars):`,
    );
    for (const issue of oversizedFiles) {
      lines.push(`  ${issue.path} (${issue.charCount} chars)`);
    }
  }

  if (orphanFiles.length > 0) {
    lines.push("Orphan instruction files:");
    for (const issue of orphanFiles) {
      lines.push(`  ${issue.path}`);
    }
  }

  return lines.join("\n");
}

function formatAgentGuidance(issues: HealthcheckIssue[]): string {
  const lines: string[] = [];

  const missingFiles = issues.filter((i) => i.type === "missing_file");
  const emptyFiles = issues.filter((i) => i.type === "empty_file");
  const orphanFiles = issues.filter((i) => i.type === "orphan_file");
  const oversizedFiles = issues.filter((i) => i.type === "oversized_file");

  if (missingFiles.length > 0) {
    lines.push("## Missing instruction files");
    lines.push("");
    lines.push(
      "The following instruction files are referenced in agents.toml but do not exist:",
    );
    lines.push("");
    for (const issue of missingFiles) {
      lines.push(`- ${issue.path}`);
    }
    lines.push("");
  }

  if (emptyFiles.length > 0) {
    lines.push("## Empty instruction files");
    lines.push("");
    lines.push("The following instruction files exist but have no content:");
    lines.push("");
    for (const issue of emptyFiles) {
      lines.push(`- ${issue.path}`);
    }
    lines.push("");
  }

  if (oversizedFiles.length > 0) {
    lines.push("## Oversized instruction files");
    lines.push("");
    lines.push(
      `The following instruction files exceed the ${MAX_INSTRUCTION_CHARS} character limit:`,
    );
    lines.push("");
    for (const issue of oversizedFiles) {
      lines.push(`- ${issue.path} (${issue.charCount} chars)`);
    }
    lines.push("");
  }

  if (orphanFiles.length > 0) {
    lines.push("## Orphan instruction files");
    lines.push("");
    lines.push(
      "The following AGENT.md files exist but are not referenced in agents.toml:",
    );
    lines.push("");
    for (const issue of orphanFiles) {
      lines.push(`- ${issue.path}`);
    }
    lines.push("");
  }

  lines.push("---");
  lines.push("");
  lines.push("**Ask the user how to resolve these issues.**");
  lines.push("");
  lines.push("Relevant commands:");
  lines.push("");

  if (missingFiles.length > 0) {
    lines.push(
      "- Create missing file: `mkdir -p <dir> && touch <dir>/AGENT.md`",
    );
    lines.push(
      "- Remove agent with missing file: `designated-agent remove <name>`",
    );
  }

  if (emptyFiles.length > 0) {
    lines.push(
      "- Write instructions to file: Edit the AGENT.md file directly",
    );
  }

  if (oversizedFiles.length > 0) {
    lines.push(
      "- Reduce file size: Edit the AGENT.md file to be more concise",
    );
    lines.push(
      "- Split into multiple agents: Break up responsibilities into separate directories",
    );
  }

  if (orphanFiles.length > 0) {
    lines.push(
      "- Register orphan file: `designated-agent add <dir>` (where <dir> contains AGENT.md)",
    );
    lines.push("- Delete orphan file: `rm <path>`");
  }

  return lines.join("\n");
}

export const healthcheckCommand = new Command()
  .name("healthcheck")
  .description("Check for missing or orphan instruction files")
  .option(
    "--agent-guidance",
    "Include detailed guidance for AI agents to resolve issues",
  )
  .action(async (options: { agentGuidance?: boolean }) => {
    const specs = await readAgentsFile();
    const issues = await healthcheck(specs);

    if (issues.length === 0) {
      console.log("All checks passed");
      Deno.exit(0);
    }

    if (options.agentGuidance) {
      console.log(formatAgentGuidance(issues));
    } else {
      console.log(formatIssuesList(issues));
    }
    Deno.exit(1);
  });
