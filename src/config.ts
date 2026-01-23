/**
 * Configuration constants for designated-agent.
 * These values may become user-configurable in the future.
 */

/** Default filename for agent instruction files */
export const INSTRUCTION_FILENAME = "AGENT.md";

/** Glob pattern to find instruction files */
export const INSTRUCTION_GLOB_PATTERN = `**/${INSTRUCTION_FILENAME}`;

/**
 * Maximum character count for instruction files.
 * Keeps context pollution manageable (~2000 tokens at 4 chars/token).
 */
export const MAX_INSTRUCTION_CHARS = 8000;

/**
 * Maximum total character count for an agent's required reading files.
 * Sub-agents have constrained context, so we allow more space for design
 * information and constraints (~8000 tokens at 4 chars/token).
 */
export const MAX_READING_LIST_CHARS = 32000;

/** Path to templates directory in user's project */
export const TEMPLATES_DIR = ".designated-agent/templates";

/** Predefined role names (bundled templates) */
export const PREDEFINED_ROLES = [
  "default",
  "design",
  "implement",
  "review-code",
  "review-design",
  "info",
] as const;

/** Type for predefined roles */
export type PredefinedRole = typeof PREDEFINED_ROLES[number];

/** Default role when none specified */
export const DEFAULT_ROLE: PredefinedRole = "default";

/** Path to Claude rules file in user's project */
export const CLAUDE_RULES_FILE = ".claude/rules/designated-agent.md";

/** Path to da-check command file in user's project */
export const DA_CHECK_COMMAND_FILE = ".claude/commands/da-check.md";
