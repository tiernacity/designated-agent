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

/** Path to template file in user's project */
export const TEMPLATE_FILE = ".designated-agent/instruction-template.md";

/** Path to Claude rules file in user's project */
export const CLAUDE_RULES_FILE = ".claude/rules/designated-agent.md";
