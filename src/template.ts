import {
  CLAUDE_RULES_FILE,
  DA_CHECK_COMMAND_FILE,
  TEMPLATE_FILE,
} from "./config.ts";
import { AGENTS_DIR } from "./agents.ts";

/** Path to bundled template file relative to this module */
const BUNDLED_TEMPLATE_PATH = new URL(
  "../templates/instruction-template.md",
  import.meta.url,
);

/** Path to bundled Claude rules file relative to this module */
const BUNDLED_CLAUDE_RULES_PATH = new URL(
  "../templates/claude-rules.md",
  import.meta.url,
);

/** Path to bundled da-check command file relative to this module */
const BUNDLED_DA_CHECK_COMMAND_PATH = new URL(
  "../templates/commands/da-check.md",
  import.meta.url,
);

/**
 * Render a template string with variable substitution.
 * Supports: {{name}}, {{instruction}}, {{paths}}, {{paths_list}}
 */
export function renderTemplate(
  template: string,
  vars: Record<string, string>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    return vars[key] ?? "";
  });
}

/**
 * Build template variables from agent data.
 */
export function buildTemplateVars(
  name: string,
  instruction: string,
  paths: string[],
  required_reading: string[] = [],
): Record<string, string> {
  const hasReading = required_reading.length > 0;
  return {
    name,
    instruction,
    paths: paths.join(", "),
    paths_list: paths.map((p) => `- ${p}`).join("\n"),
    required_reading: required_reading.join(", "),
    required_reading_list: required_reading.map((p) => `- ${p}`).join("\n"),
    required_reading_section: hasReading
      ? `## REQUIRED READING

**You MUST read the following files before proceeding with any work:**

${required_reading.map((p) => `- ${p}`).join("\n")}

Read these files now. They contain essential context, design decisions, and constraints for your task.

---

`
      : "",
  };
}

/**
 * Read template file from filesystem.
 * Throws if file doesn't exist.
 */
export async function readTemplateFile(
  basePath: string = ".",
): Promise<string> {
  const filePath = `${basePath}/${TEMPLATE_FILE}`;
  try {
    return await Deno.readTextFile(filePath);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new Error(
        `${TEMPLATE_FILE} not found. Run 'designated-agent init' first.`,
      );
    }
    throw error;
  }
}

/**
 * Read the bundled template from this package.
 */
async function readBundledTemplate(): Promise<string> {
  return await Deno.readTextFile(BUNDLED_TEMPLATE_PATH);
}

/**
 * Read the bundled Claude rules from this package.
 */
async function readBundledClaudeRules(): Promise<string> {
  return await Deno.readTextFile(BUNDLED_CLAUDE_RULES_PATH);
}

/**
 * Read the bundled da-check command from this package.
 */
async function readBundledDaCheckCommand(): Promise<string> {
  return await Deno.readTextFile(BUNDLED_DA_CHECK_COMMAND_PATH);
}

/**
 * Initialize template file by copying from bundled template (idempotent).
 * Returns true if file was created/updated, false if it already existed.
 */
export async function initTemplateFile(
  basePath: string = ".",
  force: boolean = false,
): Promise<boolean> {
  const dirPath = `${basePath}/${AGENTS_DIR}`;
  const filePath = `${basePath}/${TEMPLATE_FILE}`;

  try {
    await Deno.mkdir(dirPath, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.AlreadyExists)) {
      throw error;
    }
  }

  if (!force) {
    try {
      await Deno.stat(filePath);
      return false;
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) {
        throw error;
      }
    }
  }

  const content = await readBundledTemplate();
  await Deno.writeTextFile(filePath, content);
  return true;
}

/**
 * Initialize Claude rules file by copying from bundled template (idempotent).
 * Creates .claude/rules/ directory if it doesn't exist.
 * Returns true if file was created/updated, false if it already existed.
 */
export async function initClaudeRulesFile(
  basePath: string = ".",
  force: boolean = false,
): Promise<boolean> {
  const filePath = `${basePath}/${CLAUDE_RULES_FILE}`;
  const dirPath = filePath.substring(0, filePath.lastIndexOf("/"));

  try {
    await Deno.mkdir(dirPath, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.AlreadyExists)) {
      throw error;
    }
  }

  if (!force) {
    try {
      await Deno.stat(filePath);
      return false;
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) {
        throw error;
      }
    }
  }

  const content = await readBundledClaudeRules();
  await Deno.writeTextFile(filePath, content);
  return true;
}

/**
 * Remove Claude rules file.
 * Returns true if file was removed, false if it didn't exist.
 */
export async function removeClaudeRulesFile(
  basePath: string = ".",
): Promise<boolean> {
  const filePath = `${basePath}/${CLAUDE_RULES_FILE}`;

  try {
    await Deno.remove(filePath);
    return true;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      return false;
    }
    throw error;
  }
}

/**
 * Initialize da-check command file by copying from bundled template (idempotent).
 * Creates .claude/commands/ directory if it doesn't exist.
 * Returns true if file was created/updated, false if it already existed.
 */
export async function initDaCheckCommandFile(
  basePath: string = ".",
  force: boolean = false,
): Promise<boolean> {
  const filePath = `${basePath}/${DA_CHECK_COMMAND_FILE}`;
  const dirPath = filePath.substring(0, filePath.lastIndexOf("/"));

  try {
    await Deno.mkdir(dirPath, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.AlreadyExists)) {
      throw error;
    }
  }

  if (!force) {
    try {
      await Deno.stat(filePath);
      return false;
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) {
        throw error;
      }
    }
  }

  const content = await readBundledDaCheckCommand();
  await Deno.writeTextFile(filePath, content);
  return true;
}

/**
 * Remove da-check command file.
 * Returns true if file was removed, false if it didn't exist.
 */
export async function removeDaCheckCommandFile(
  basePath: string = ".",
): Promise<boolean> {
  const filePath = `${basePath}/${DA_CHECK_COMMAND_FILE}`;

  try {
    await Deno.remove(filePath);
    return true;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      return false;
    }
    throw error;
  }
}
