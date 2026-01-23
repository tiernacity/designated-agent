import { Eta } from "eta";
import { parse } from "@std/toml";
import {
  CLAUDE_RULES_FILE,
  DA_CHECK_COMMAND_FILE,
  ROLES_FILE,
  TEMPLATES_DIR,
} from "./config.ts";
import { AGENTS_DIR } from "./agents.ts";

/** Path to bundled role templates directory */
const BUNDLED_ROLES_DIR = new URL(
  "../templates/roles/",
  import.meta.url,
);

/** Path to bundled roles.toml file */
const BUNDLED_ROLES_FILE = new URL(
  "../templates/roles.toml",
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

/** Role configuration from roles.toml */
export interface RoleConfig {
  name: string;
  template: string;
  description: string;
}

/** Wrapper for roles.toml file structure */
interface RolesFile {
  roles?: RoleConfig[];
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
 * Read and parse roles.toml file.
 * Falls back to bundled roles.toml if user file doesn't exist.
 */
export async function readRolesFile(
  basePath: string = ".",
): Promise<RoleConfig[]> {
  const userPath = `${basePath}/${ROLES_FILE}`;

  // Try user config first
  try {
    const content = await Deno.readTextFile(userPath);
    const parsed = parse(content) as RolesFile;
    return parsed.roles ?? [];
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) {
      throw error;
    }
  }

  // Fall back to bundled config
  const content = await Deno.readTextFile(BUNDLED_ROLES_FILE);
  const parsed = parse(content) as RolesFile;
  return parsed.roles ?? [];
}

/**
 * Get a role configuration by name.
 */
export async function getRoleConfig(
  roleName: string,
  basePath: string = ".",
): Promise<RoleConfig> {
  const roles = await readRolesFile(basePath);
  const role = roles.find((r) => r.name === roleName);
  if (!role) {
    throw new Error(
      `Role '${roleName}' not found. Run 'da agent roles' to list available roles.`,
    );
  }
  return role;
}

/**
 * Read a role template with fallback resolution.
 * Looks up template filename from roles.toml, then:
 * Priority: user template > bundled template > error
 */
export async function readRoleTemplate(
  roleName: string,
  basePath: string = ".",
): Promise<string> {
  // Get the template filename from role config
  const role = await getRoleConfig(roleName, basePath);
  const templateFile = role.template;

  // Try user template first
  const userPath = `${basePath}/${TEMPLATES_DIR}/${templateFile}`;
  try {
    return await Deno.readTextFile(userPath);
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) {
      throw error;
    }
  }

  // Try bundled template
  const bundledPath = new URL(templateFile, BUNDLED_ROLES_DIR);
  try {
    return await Deno.readTextFile(bundledPath);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new Error(
        `Template '${templateFile}' for role '${roleName}' not found.`,
      );
    }
    throw error;
  }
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
 * Initialize roles.toml by copying from bundled file.
 * Returns true if file was created/updated, false if it already existed.
 */
export async function initRolesFile(
  basePath: string = ".",
  force: boolean = false,
): Promise<boolean> {
  const agentsDir = `${basePath}/${AGENTS_DIR}`;
  const filePath = `${basePath}/${ROLES_FILE}`;

  // Ensure directory exists
  try {
    await Deno.mkdir(agentsDir, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.AlreadyExists)) {
      throw error;
    }
  }

  // Check if file already exists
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

  // Copy bundled roles.toml
  const content = await Deno.readTextFile(BUNDLED_ROLES_FILE);
  await Deno.writeTextFile(filePath, content);
  return true;
}

/**
 * Initialize templates directory with template files for all configured roles.
 * Returns the number of templates created/updated.
 */
export async function initTemplatesDirectory(
  basePath: string = ".",
  force: boolean = false,
): Promise<{ created: string[]; skipped: string[] }> {
  const templatesDir = `${basePath}/${TEMPLATES_DIR}`;

  // Ensure directory exists
  try {
    await Deno.mkdir(templatesDir, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.AlreadyExists)) {
      throw error;
    }
  }

  // Get roles from config (will use bundled if no user config)
  const roles = await readRolesFile(basePath);

  const created: string[] = [];
  const skipped: string[] = [];

  // Track which template files we've already processed
  const processedTemplates = new Set<string>();

  // Copy template files for each role
  for (const role of roles) {
    const templateFile = role.template;

    // Skip if we've already processed this template
    if (processedTemplates.has(templateFile)) {
      continue;
    }
    processedTemplates.add(templateFile);

    const destPath = `${templatesDir}/${templateFile}`;
    const bundledPath = new URL(templateFile, BUNDLED_ROLES_DIR);

    // Check if file already exists
    if (!force) {
      try {
        await Deno.stat(destPath);
        skipped.push(templateFile);
        continue;
      } catch (error) {
        if (!(error instanceof Deno.errors.NotFound)) {
          throw error;
        }
      }
    }

    // Try to copy bundled template
    try {
      const content = await Deno.readTextFile(bundledPath);
      await Deno.writeTextFile(destPath, content);
      created.push(templateFile);
    } catch (error) {
      if (error instanceof Deno.errors.NotFound) {
        // Bundled template doesn't exist - that's OK for custom roles
        // User will need to create the template manually
        continue;
      }
      throw error;
    }
  }

  return { created, skipped };
}

/**
 * List all available roles from roles.toml.
 */
export async function listAvailableRoles(
  basePath: string = ".",
): Promise<RoleConfig[]> {
  return await readRolesFile(basePath);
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
