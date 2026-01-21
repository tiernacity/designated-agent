import { TEMPLATE_FILE } from "./config.ts";
import { AGENTS_DIR } from "./agents.ts";

/** Path to bundled template file relative to this module */
const BUNDLED_TEMPLATE_PATH = new URL(
  "../templates/instruction-template.md",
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
): Record<string, string> {
  return {
    name,
    instruction,
    paths: paths.join(", "),
    paths_list: paths.map((p) => `- ${p}`).join("\n"),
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
 * Initialize template file by copying from bundled template (idempotent).
 * Returns true if file was created, false if it already existed.
 */
export async function initTemplateFile(
  basePath: string = ".",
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

  try {
    await Deno.stat(filePath);
    return false;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      const content = await readBundledTemplate();
      await Deno.writeTextFile(filePath, content);
      return true;
    }
    throw error;
  }
}
