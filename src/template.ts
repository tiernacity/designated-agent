import { Eta } from "eta";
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

/** Eta template engine instance */
const eta = new Eta({
  // Don't auto-escape HTML - we're generating markdown
  autoEscape: false,
  // Use raw output by default
  autoTrim: false,
});

/** Template data for agent instruction rendering */
export interface TemplateData {
  name: string;
  instruction: string;
  paths: string[];
  required_reading: string[];
}

/**
 * Render a template string with Eta.
 * Templates have access to the full TemplateData object via `it`.
 *
 * Eta syntax:
 * - <%= it.name %> - output a value
 * - <% if (it.condition) { %> ... <% } %> - conditionals
 * - <% it.items.forEach(function(item) { %> ... <% }) %> - loops
 */
export function renderTemplate(
  template: string,
  data: TemplateData,
): string {
  return eta.renderString(template, data);
}

/**
 * Build template data from agent data.
 * Now passes raw data - templates handle formatting with Eta.
 */
export function buildTemplateVars(
  name: string,
  instruction: string,
  paths: string[],
  required_reading: string[] = [],
): TemplateData {
  return {
    name,
    instruction,
    paths,
    required_reading,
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
