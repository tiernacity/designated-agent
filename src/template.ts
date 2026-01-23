import { Eta } from "eta";
import {
  CLAUDE_RULES_FILE,
  DA_CHECK_COMMAND_FILE,
  DEFAULT_ROLE,
  PREDEFINED_ROLES,
  type PredefinedRole,
  TEMPLATES_DIR,
} from "./config.ts";
import { AGENTS_DIR } from "./agents.ts";

/** Path to bundled role templates directory */
const BUNDLED_ROLES_DIR = new URL(
  "../templates/roles/",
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

/** Role information for listing */
export interface RoleInfo {
  name: string;
  description: string;
  source: "bundled" | "custom";
}

/** Role descriptions for predefined roles */
const ROLE_DESCRIPTIONS: Record<PredefinedRole, string> = {
  default: "General purpose agent",
  design: "Designing and planning changes",
  implement: "Implementing code changes",
  "review-code": "Reviewing code for quality and correctness",
  "review-design": "Reviewing designs and architecture",
  info: "Gathering information and answering questions",
};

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
 * Read a role template with fallback resolution.
 * Priority: user override > bundled > error
 */
export async function readRoleTemplate(
  role: string,
  basePath: string = ".",
): Promise<string> {
  // Try user override first
  const userPath = `${basePath}/${TEMPLATES_DIR}/${role}.md`;
  try {
    return await Deno.readTextFile(userPath);
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) {
      throw error;
    }
  }

  // Try bundled template
  const bundledPath = new URL(`${role}.md`, BUNDLED_ROLES_DIR);
  try {
    return await Deno.readTextFile(bundledPath);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new Error(
        `Role '${role}' not found. Run 'da agent roles' to list available roles.`,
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
 * Initialize templates directory with all bundled role templates.
 * Returns the number of templates created/updated.
 */
export async function initTemplatesDirectory(
  basePath: string = ".",
  force: boolean = false,
): Promise<{ created: string[]; skipped: string[] }> {
  const agentsDir = `${basePath}/${AGENTS_DIR}`;
  const templatesDir = `${basePath}/${TEMPLATES_DIR}`;

  // Ensure directories exist
  try {
    await Deno.mkdir(agentsDir, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.AlreadyExists)) {
      throw error;
    }
  }

  try {
    await Deno.mkdir(templatesDir, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.AlreadyExists)) {
      throw error;
    }
  }

  const created: string[] = [];
  const skipped: string[] = [];

  // Copy all predefined role templates
  for (const role of PREDEFINED_ROLES) {
    const destPath = `${templatesDir}/${role}.md`;
    const bundledPath = new URL(`${role}.md`, BUNDLED_ROLES_DIR);

    // Check if file already exists
    if (!force) {
      try {
        await Deno.stat(destPath);
        skipped.push(role);
        continue;
      } catch (error) {
        if (!(error instanceof Deno.errors.NotFound)) {
          throw error;
        }
      }
    }

    // Copy bundled template
    const content = await Deno.readTextFile(bundledPath);
    await Deno.writeTextFile(destPath, content);
    created.push(role);
  }

  return { created, skipped };
}

/**
 * List all available roles (bundled and custom).
 */
export async function listAvailableRoles(
  basePath: string = ".",
): Promise<RoleInfo[]> {
  const roles: RoleInfo[] = [];
  const seenNames = new Set<string>();

  // Check user templates directory first
  const userTemplatesDir = `${basePath}/${TEMPLATES_DIR}`;
  try {
    for await (const entry of Deno.readDir(userTemplatesDir)) {
      if (entry.isFile && entry.name.endsWith(".md")) {
        const name = entry.name.replace(/\.md$/, "");
        seenNames.add(name);
        const isPredefined = PREDEFINED_ROLES.includes(
          name as PredefinedRole,
        );
        roles.push({
          name,
          description: isPredefined
            ? ROLE_DESCRIPTIONS[name as PredefinedRole] + " (customized)"
            : "Custom role",
          source: "custom",
        });
      }
    }
  } catch (error) {
    if (!(error instanceof Deno.errors.NotFound)) {
      throw error;
    }
  }

  // Add bundled roles not already customized
  for (const role of PREDEFINED_ROLES) {
    if (!seenNames.has(role)) {
      roles.push({
        name: role,
        description: ROLE_DESCRIPTIONS[role],
        source: "bundled",
      });
    }
  }

  // Sort: default first, then alphabetically
  roles.sort((a, b) => {
    if (a.name === DEFAULT_ROLE) return -1;
    if (b.name === DEFAULT_ROLE) return 1;
    return a.name.localeCompare(b.name);
  });

  return roles;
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
