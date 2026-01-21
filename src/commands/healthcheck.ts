import { Command } from "@cliffy/command";
import {
  healthcheck,
  type HealthcheckIssue,
  readAgentsFile,
} from "../agents.ts";
import { MAX_INSTRUCTION_CHARS, MAX_READING_LIST_CHARS } from "../config.ts";

function formatIssuesList(issues: HealthcheckIssue[]): string {
  const lines: string[] = [];
  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  const infos = issues.filter((i) => i.severity === "info");

  if (errors.length > 0) {
    lines.push("ERRORS (must be fixed):");

    const missingInstruction = errors.filter(
      (i) => i.type === "missing_instruction",
    );
    const missingReading = errors.filter((i) => i.type === "missing_reading");

    if (missingInstruction.length > 0) {
      lines.push("  Missing instruction files:");
      for (const issue of missingInstruction) {
        lines.push(`    ${issue.path}`);
      }
    }

    if (missingReading.length > 0) {
      lines.push("  Missing required reading files:");
      for (const issue of missingReading) {
        lines.push(`    ${issue.path} (agent: ${issue.agentName})`);
      }
    }
  }

  if (warnings.length > 0) {
    if (errors.length > 0) lines.push("");
    lines.push("WARNINGS:");

    const emptyFiles = warnings.filter((i) => i.type === "empty_file");
    const emptyReading = warnings.filter((i) => i.type === "empty_reading");
    const orphanFiles = warnings.filter((i) => i.type === "orphan_file");
    const oversizedInstruction = warnings.filter(
      (i) => i.type === "oversized_instruction",
    );
    const oversizedReadingList = warnings.filter(
      (i) => i.type === "oversized_reading_list",
    );

    if (emptyFiles.length > 0) {
      lines.push("  Empty instruction files:");
      for (const issue of emptyFiles) {
        lines.push(`    ${issue.path}`);
      }
    }

    if (emptyReading.length > 0) {
      lines.push("  Empty required reading files:");
      for (const issue of emptyReading) {
        lines.push(`    ${issue.path} (agent: ${issue.agentName})`);
      }
    }

    if (oversizedInstruction.length > 0) {
      lines.push(
        `  Oversized instruction files (>${MAX_INSTRUCTION_CHARS} chars):`,
      );
      for (const issue of oversizedInstruction) {
        lines.push(`    ${issue.path} (${issue.charCount} chars)`);
      }
    }

    if (oversizedReadingList.length > 0) {
      lines.push(
        `  Oversized reading lists (>${MAX_READING_LIST_CHARS} chars total):`,
      );
      for (const issue of oversizedReadingList) {
        lines.push(`    ${issue.agentName} (${issue.charCount} chars)`);
      }
    }

    if (orphanFiles.length > 0) {
      lines.push("  Orphan instruction files (can be cleaned up):");
      for (const issue of orphanFiles) {
        lines.push(`    ${issue.path}`);
      }
    }
  }

  if (infos.length > 0) {
    if (errors.length > 0 || warnings.length > 0) lines.push("");
    lines.push("INFO:");

    const noReadingList = infos.filter((i) => i.type === "no_reading_list");

    if (noReadingList.length > 0) {
      lines.push("  Agents without required reading:");
      for (const issue of noReadingList) {
        lines.push(`    ${issue.agentName}`);
      }
    }
  }

  return lines.join("\n");
}

function formatAgentGuidance(issues: HealthcheckIssue[]): string {
  const lines: string[] = [];
  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  const infos = issues.filter((i) => i.severity === "info");

  if (errors.length > 0) {
    lines.push("# ERRORS (must be fixed before proceeding)");
    lines.push("");

    const missingInstruction = errors.filter(
      (i) => i.type === "missing_instruction",
    );
    const missingReading = errors.filter((i) => i.type === "missing_reading");

    if (missingInstruction.length > 0) {
      lines.push("## Missing instruction files");
      lines.push("");
      lines.push(
        "The following instruction files are referenced in agents.toml but do not exist:",
      );
      lines.push("");
      for (const issue of missingInstruction) {
        lines.push(`- ${issue.path}`);
      }
      lines.push("");
    }

    if (missingReading.length > 0) {
      lines.push("## Missing required reading files");
      lines.push("");
      lines.push(
        "The following required reading files are referenced but do not exist:",
      );
      lines.push("");
      for (const issue of missingReading) {
        lines.push(`- ${issue.path} (agent: ${issue.agentName})`);
      }
      lines.push("");
    }
  }

  if (warnings.length > 0) {
    lines.push("# WARNINGS");
    lines.push("");

    const emptyFiles = warnings.filter((i) => i.type === "empty_file");
    const emptyReading = warnings.filter((i) => i.type === "empty_reading");
    const orphanFiles = warnings.filter((i) => i.type === "orphan_file");
    const oversizedInstruction = warnings.filter(
      (i) => i.type === "oversized_instruction",
    );
    const oversizedReadingList = warnings.filter(
      (i) => i.type === "oversized_reading_list",
    );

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

    if (emptyReading.length > 0) {
      lines.push("## Empty required reading files");
      lines.push("");
      lines.push(
        "The following required reading files exist but have no content:",
      );
      lines.push("");
      for (const issue of emptyReading) {
        lines.push(`- ${issue.path} (agent: ${issue.agentName})`);
      }
      lines.push("");
    }

    if (oversizedInstruction.length > 0) {
      lines.push("## Oversized instruction files");
      lines.push("");
      lines.push(
        `The following instruction files exceed the ${MAX_INSTRUCTION_CHARS} character limit:`,
      );
      lines.push("");
      for (const issue of oversizedInstruction) {
        lines.push(`- ${issue.path} (${issue.charCount} chars)`);
      }
      lines.push("");
    }

    if (oversizedReadingList.length > 0) {
      lines.push("## Oversized reading lists");
      lines.push("");
      lines.push(
        `The following agents have reading lists exceeding ${MAX_READING_LIST_CHARS} chars total:`,
      );
      lines.push("");
      for (const issue of oversizedReadingList) {
        lines.push(`- ${issue.agentName} (${issue.charCount} chars)`);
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
  }

  if (infos.length > 0) {
    lines.push("# INFO");
    lines.push("");

    const noReadingList = infos.filter((i) => i.type === "no_reading_list");

    if (noReadingList.length > 0) {
      lines.push("## Agents without required reading");
      lines.push("");
      lines.push(
        "The following agents have no required reading files configured:",
      );
      lines.push("");
      for (const issue of noReadingList) {
        lines.push(`- ${issue.agentName}`);
      }
      lines.push("");
    }
  }

  lines.push("---");
  lines.push("");
  lines.push("**Ask the user how to resolve these issues.**");
  lines.push("");
  lines.push("Relevant commands:");
  lines.push("");

  const missingInstruction = errors.filter(
    (i) => i.type === "missing_instruction",
  );
  const missingReading = errors.filter((i) => i.type === "missing_reading");
  const emptyFiles = warnings.filter((i) => i.type === "empty_file");
  const emptyReading = warnings.filter((i) => i.type === "empty_reading");
  const orphanFiles = warnings.filter((i) => i.type === "orphan_file");
  const oversizedInstruction = warnings.filter(
    (i) => i.type === "oversized_instruction",
  );

  if (missingInstruction.length > 0) {
    lines.push(
      "- Create missing file: `mkdir -p <dir> && touch <dir>/AGENT.md`",
    );
    lines.push(
      "- Remove agent with missing file: `designated-agent remove <name>`",
    );
  }

  if (missingReading.length > 0) {
    lines.push("- Create missing reading file or update reading list");
    lines.push(
      "- Update reading list: `designated-agent reading <name> [files...]`",
    );
  }

  if (emptyFiles.length > 0) {
    lines.push(
      "- Write instructions to file: Edit the AGENT.md file directly",
    );
  }

  if (emptyReading.length > 0) {
    lines.push(
      "- Add content to empty reading files or remove them from reading list",
    );
  }

  if (oversizedInstruction.length > 0) {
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

    const hasErrors = issues.some((i) => i.severity === "error");
    const hasWarnings = issues.some((i) => i.severity === "warning");

    if (issues.length === 0) {
      console.log("All checks passed");
      Deno.exit(0);
    }

    if (options.agentGuidance) {
      console.log(formatAgentGuidance(issues));
    } else {
      console.log(formatIssuesList(issues));
    }

    // Show summary status
    if (!hasErrors && !hasWarnings) {
      console.log("\nAll checks passed");
    }

    // Exit with error code only if there are actual errors (not warnings or info)
    Deno.exit(hasErrors ? 1 : 0);
  });
