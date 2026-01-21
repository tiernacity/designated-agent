import { Command } from "@cliffy/command";
import {
  healthcheck,
  type HealthcheckIssue,
  readAgentsFile,
} from "../agents.ts";
import { MAX_INSTRUCTION_CHARS, MAX_READING_LIST_CHARS } from "../config.ts";

function formatUserGuidance(issues: HealthcheckIssue[]): string {
  const lines: string[] = [];
  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  const infos = issues.filter((i) => i.severity === "info");

  // Categorize issues by type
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
  const oversizedReadingList = warnings.filter(
    (i) => i.type === "oversized_reading_list",
  );
  const noReadingList = infos.filter((i) => i.type === "no_reading_list");

  // ERRORS - Must fix for system to function
  if (errors.length > 0) {
    lines.push("ERRORS - address these now to ensure the system functions:");
    lines.push("");

    if (missingInstruction.length > 0) {
      for (const issue of missingInstruction) {
        lines.push(`  ✗ Missing: ${issue.path}`);
        lines.push(
          "    This agent is registered but its instruction file doesn't exist.",
        );
        lines.push("    → Create the file, or remove the agent with:");
        lines.push(`      designated-agent remove <name>`);
        lines.push("");
      }
    }

    if (missingReading.length > 0) {
      for (const issue of missingReading) {
        lines.push(`  ✗ Missing: ${issue.path} (agent: ${issue.agentName})`);
        lines.push(
          "    This file is in the agent's required reading list but doesn't exist.",
        );
        lines.push("    → Create the file, or update the reading list with:");
        lines.push(
          `      designated-agent reading ${issue.agentName} [files...]`,
        );
        lines.push("");
      }
    }
  }

  // WARNINGS - Should address for best results
  if (warnings.length > 0) {
    if (errors.length > 0) lines.push("");
    lines.push("WARNINGS - consider addressing these for better results:");
    lines.push("");

    if (oversizedInstruction.length > 0) {
      for (const issue of oversizedInstruction) {
        lines.push(
          `  ⚠ Oversized: ${issue.path} (${issue.charCount}/${MAX_INSTRUCTION_CHARS} chars)`,
        );
        lines.push(
          "    Large instruction files consume excessive context and may degrade performance.",
        );
        lines.push(
          "    → Consider summarizing, removing outdated content, or splitting into multiple agents.",
        );
        lines.push("");
      }
    }

    if (oversizedReadingList.length > 0) {
      for (const issue of oversizedReadingList) {
        lines.push(
          `  ⚠ Oversized reading list: ${issue.agentName} (${issue.charCount}/${MAX_READING_LIST_CHARS} chars total)`,
        );
        lines.push(
          "    The combined reading material is large and may consume excessive context.",
        );
        lines.push(
          "    → Consider reducing the reading list to essential files only.",
        );
        lines.push("");
      }
    }

    if (emptyFiles.length > 0) {
      for (const issue of emptyFiles) {
        lines.push(`  ⚠ Empty: ${issue.path}`);
        lines.push(
          "    This instruction file exists but has no content. The agent has no guidance.",
        );
        lines.push(
          "    → Add instructions, or remove the agent if it's not needed.",
        );
        lines.push("");
      }
    }

    if (emptyReading.length > 0) {
      for (const issue of emptyReading) {
        lines.push(`  ⚠ Empty: ${issue.path} (agent: ${issue.agentName})`);
        lines.push(
          "    This required reading file exists but has no content.",
        );
        lines.push(
          "    → Add content, or remove it from the reading list.",
        );
        lines.push("");
      }
    }

    if (orphanFiles.length > 0) {
      for (const issue of orphanFiles) {
        const dir = issue.path?.replace(/\/AGENT\.md$/, "") ?? "";
        lines.push(`  ⚠ Orphan: ${issue.path}`);
        lines.push(
          "    This AGENT.md file exists but isn't registered. It won't be matched to any paths.",
        );
        lines.push("    → Register it, or delete it if not needed:");
        lines.push(`      designated-agent add ${dir}`);
        lines.push("");
      }
    }
  }

  // INFO - Suggestions for improvement
  if (infos.length > 0) {
    if (errors.length > 0 || warnings.length > 0) lines.push("");
    lines.push("INFO - suggestions for improvement:");
    lines.push("");

    if (noReadingList.length > 0) {
      const agentNames = noReadingList.map((i) => i.agentName).join(", ");
      lines.push(`  ℹ Agents without required reading: ${agentNames}`);
      lines.push(
        "    Consider adding documentation files to help agents understand context.",
      );
      lines.push("    → Add reading material with:");
      lines.push(
        `      designated-agent reading <agent-name> <file1> <file2> ...`,
      );
      lines.push("");
    }
  }

  // Footer
  lines.push("---");
  lines.push("Run `designated-agent healthcheck` again after making changes.");

  return lines.join("\n");
}

function formatAgentGuidance(issues: HealthcheckIssue[]): string {
  const lines: string[] = [];
  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");
  const infos = issues.filter((i) => i.severity === "info");

  // Categorize issues by type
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
  const oversizedReadingList = warnings.filter(
    (i) => i.type === "oversized_reading_list",
  );
  const noReadingList = infos.filter((i) => i.type === "no_reading_list");

  // ERRORS - Must stop and fix
  if (errors.length > 0) {
    lines.push("# ACTION REQUIRED: ERRORS");
    lines.push("");
    lines.push(
      "You MUST stop and help the user fix these issues before proceeding.",
    );
    lines.push("");

    if (missingInstruction.length > 0) {
      for (const issue of missingInstruction) {
        lines.push(
          `**ERROR**: The instruction file \`${issue.path}\` is missing.`,
        );
        lines.push("");
        lines.push("You should tell the user:");
        lines.push(
          `> The agent instruction file at \`${issue.path}\` does not exist.`,
        );
        lines.push(
          "> This agent cannot function until the file is created or the agent is removed.",
        );
        lines.push("");
        lines.push("Offer to help by:");
        lines.push(
          `- Creating the file with initial content: \`mkdir -p $(dirname ${issue.path}) && touch ${issue.path}\``,
        );
        lines.push(
          `- Or removing the agent: \`designated-agent remove <name>\``,
        );
        lines.push("");
      }
    }

    if (missingReading.length > 0) {
      for (const issue of missingReading) {
        lines.push(
          `**ERROR**: Required reading file \`${issue.path}\` is missing (agent: ${issue.agentName}).`,
        );
        lines.push("");
        lines.push("You should tell the user:");
        lines.push(
          `> The file \`${issue.path}\` is listed as required reading for agent "${issue.agentName}" but does not exist.`,
        );
        lines.push("> The agent cannot function correctly without this file.");
        lines.push("");
        lines.push("Offer to help by:");
        lines.push(`- Creating or locating the missing file`);
        lines.push(
          `- Or updating the reading list: \`designated-agent reading ${issue.agentName} [corrected-files...]\``,
        );
        lines.push("");
      }
    }
  }

  // WARNINGS - Should address
  if (warnings.length > 0) {
    lines.push("# WARNINGS");
    lines.push("");

    if (oversizedInstruction.length > 0) {
      for (const issue of oversizedInstruction) {
        lines.push(
          `**WARN**: Agent file \`${issue.path}\` is large (${issue.charCount} chars, limit: ${MAX_INSTRUCTION_CHARS}).`,
        );
        lines.push("");
        lines.push("You should warn the user:");
        lines.push(
          `> The instruction file at \`${issue.path}\` is ${issue.charCount} characters, exceeding the ${MAX_INSTRUCTION_CHARS} character limit.`,
        );
        lines.push(
          "> Large instruction files consume excessive context and may degrade agent performance.",
        );
        lines.push("");
        lines.push("Offer to help by:");
        lines.push("- Summarizing the content to reduce size");
        lines.push("- Pruning out-of-date or redundant information");
        lines.push("- Splitting responsibilities into multiple agents");
        lines.push("");
      }
    }

    if (oversizedReadingList.length > 0) {
      for (const issue of oversizedReadingList) {
        lines.push(
          `**WARN**: Agent "${issue.agentName}" has an oversized reading list (${issue.charCount} chars total, limit: ${MAX_READING_LIST_CHARS}).`,
        );
        lines.push("");
        lines.push("You should warn the user:");
        lines.push(
          `> The combined content of required reading files for agent "${issue.agentName}" is ${issue.charCount} characters.`,
        );
        lines.push(
          "> This may consume excessive context. Consider reducing the reading list.",
        );
        lines.push("");
        lines.push("Offer to help by:");
        lines.push("- Reviewing which files are truly essential");
        lines.push("- Summarizing large files");
        lines.push("");
      }
    }

    if (emptyFiles.length > 0) {
      for (const issue of emptyFiles) {
        lines.push(`**WARN**: Instruction file \`${issue.path}\` is empty.`);
        lines.push("");
        lines.push("You should warn the user:");
        lines.push(
          `> The instruction file at \`${issue.path}\` exists but has no content.`,
        );
        lines.push("> This agent has no instructions to follow.");
        lines.push("");
        lines.push("Offer to help by:");
        lines.push(
          "- Writing initial instructions based on the module's purpose",
        );
        lines.push("- Removing the agent if it's not needed");
        lines.push("");
      }
    }

    if (emptyReading.length > 0) {
      for (const issue of emptyReading) {
        lines.push(
          `**WARN**: Required reading file \`${issue.path}\` is empty (agent: ${issue.agentName}).`,
        );
        lines.push("");
        lines.push("You should warn the user:");
        lines.push(
          `> The file \`${issue.path}\` is listed as required reading for agent "${issue.agentName}" but is empty.`,
        );
        lines.push("> The agent may be missing important context.");
        lines.push("");
        lines.push("Offer to help by:");
        lines.push("- Adding content to the file");
        lines.push("- Removing it from the reading list if not needed");
        lines.push("");
      }
    }

    if (orphanFiles.length > 0) {
      for (const issue of orphanFiles) {
        lines.push(
          `**WARN**: Orphan instruction file found at \`${issue.path}\`.`,
        );
        lines.push("");
        lines.push("You should warn the user:");
        lines.push(
          `> An AGENT.md file exists at \`${issue.path}\` but is not registered in agents.toml.`,
        );
        lines.push("> This agent will not be matched to any paths.");
        lines.push("");
        lines.push("Offer to help by:");
        const dir = issue.path?.replace(/\/AGENT\.md$/, "") ?? "";
        lines.push(`- Registering it: \`designated-agent add ${dir}\``);
        lines.push(`- Or deleting it: \`rm ${issue.path}\``);
        lines.push("");
      }
    }
  }

  // INFO - Suggestions
  if (infos.length > 0) {
    lines.push("# INFO");
    lines.push("");

    if (noReadingList.length > 0) {
      const agentNames = noReadingList.map((i) => `"${i.agentName}"`).join(
        ", ",
      );
      lines.push(
        `**INFO**: The following agents have empty reading lists: ${agentNames}`,
      );
      lines.push("");
      lines.push("You should inform the user:");
      lines.push("> These agents have no required reading files configured.");
      lines.push(
        "> Consider adding documentation files to help agents understand context.",
      );
      lines.push("");
      lines.push("Ask the user:");
      lines.push(
        "> Would you like to add documentation files to any of these agents' reading lists?",
      );
      lines.push("");
      lines.push("If yes, help them identify relevant files and use:");
      lines.push("```");
      lines.push("designated-agent reading <agent-name> <file1> <file2> ...");
      lines.push("```");
      lines.push("");
    }
  }

  // Footer with re-run instruction
  lines.push("---");
  lines.push("");
  lines.push(
    "**After addressing any issues above, run this healthcheck again to verify fixes.**",
  );
  lines.push("");
  lines.push(
    'If all issues are resolved, report to the user: "The designated agent system is healthy."',
  );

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
      if (options.agentGuidance) {
        console.log("The designated agent system is healthy.");
        console.log("");
        console.log(
          "All agents are correctly configured with valid instruction files.",
        );
      } else {
        console.log("All checks passed");
      }
      Deno.exit(0);
    }

    if (options.agentGuidance) {
      console.log(formatAgentGuidance(issues));
    } else {
      console.log(formatUserGuidance(issues));
    }

    // Show summary status
    if (!hasErrors && !hasWarnings) {
      console.log("\nAll checks passed");
    }

    // Exit with error code only if there are actual errors (not warnings or info)
    Deno.exit(hasErrors ? 1 : 0);
  });
