import { parse, stringify } from "@std/toml";
import { globToRegExp } from "@std/path/glob-to-regexp";
import { INSTRUCTION_FILENAME, MAX_INSTRUCTION_CHARS } from "./config.ts";

/** Agent spec configuration */
export interface AgentSpec {
  name: string;
  instruction: string;
  paths: string[];
}

/** Wrapper for TOML file structure */
interface AgentsFile {
  agents?: AgentSpec[];
}

/** Default path for agents.toml relative to working directory */
export const AGENTS_DIR = ".designated-agent";
export const AGENTS_FILE = `${AGENTS_DIR}/agents.toml`;

/** Parse agents.toml content into array of specs */
export function parseAgentsToml(content: string): AgentSpec[] {
  const parsed = parse(content) as AgentsFile;
  return parsed.agents ?? [];
}

/** Stringify array of specs to TOML format */
export function stringifyAgentsToml(specs: AgentSpec[]): string {
  if (specs.length === 0) {
    return "# Agent specs - add agents with: designated-agent add <dir> [--name <name>]\n";
  }
  return stringify({ agents: specs });
}

/** Add a new agent spec */
export function addAgent(
  specs: AgentSpec[],
  name: string,
  instruction: string,
  paths: string[] = [],
): AgentSpec[] {
  if (specs.some((s) => s.name === name)) {
    throw new Error(`Agent '${name}' already exists`);
  }
  return [...specs, { name, instruction, paths }];
}

/** Remove an agent spec by name */
export function removeAgent(specs: AgentSpec[], name: string): AgentSpec[] {
  const filtered = specs.filter((s) => s.name !== name);
  if (filtered.length === specs.length) {
    throw new Error(`Agent '${name}' not found`);
  }
  return filtered;
}

/** Get an agent spec by name */
export function getAgent(specs: AgentSpec[], name: string): AgentSpec {
  const agent = specs.find((s) => s.name === name);
  if (!agent) {
    throw new Error(`Agent '${name}' not found`);
  }
  return agent;
}

/** Update an agent's paths */
export function updatePaths(
  specs: AgentSpec[],
  name: string,
  paths: string[],
): AgentSpec[] {
  const index = specs.findIndex((s) => s.name === name);
  if (index === -1) {
    throw new Error(`Agent '${name}' not found`);
  }
  const updated = [...specs];
  updated[index] = { ...specs[index], paths };
  return updated;
}

/** Check if instruction file exists (relative to repo root) */
export async function instructionFileExists(
  instructionPath: string,
  basePath: string = ".",
): Promise<boolean> {
  if (!instructionPath) return true;
  const fullPath = `${basePath}/${instructionPath}`;
  try {
    await Deno.stat(fullPath);
    return true;
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      return false;
    }
    throw error;
  }
}

/** Read instruction content from file */
export async function readInstructionFile(
  instructionPath: string,
  basePath: string = ".",
): Promise<string> {
  if (!instructionPath) return "";
  const fullPath = `${basePath}/${instructionPath}`;
  return await Deno.readTextFile(fullPath);
}

/** Healthcheck issue types */
export interface HealthcheckIssue {
  type: "missing_file" | "orphan_file" | "empty_file" | "oversized_file";
  path: string;
  /** Character count for oversized_file issues */
  charCount?: number;
}

/** Find all AGENT.md files using glob pattern */
export async function findInstructionFiles(
  basePath: string = ".",
): Promise<string[]> {
  const files: string[] = [];
  const glob = new Deno.Command("find", {
    args: [basePath, "-name", INSTRUCTION_FILENAME, "-type", "f"],
    stdout: "piped",
    stderr: "piped",
  });
  const output = await glob.output();
  if (output.success) {
    const text = new TextDecoder().decode(output.stdout);
    for (const line of text.trim().split("\n")) {
      if (line) {
        // Convert to relative path from basePath
        const relative = line.startsWith(basePath + "/")
          ? line.slice(basePath.length + 1)
          : line.startsWith("./")
          ? line.slice(2)
          : line;
        if (relative && relative !== basePath) {
          files.push(relative);
        }
      }
    }
  }
  return files;
}

/** Check if instruction file is empty */
export async function instructionFileEmpty(
  instructionPath: string,
  basePath: string = ".",
): Promise<boolean> {
  if (!instructionPath) return false;
  const fullPath = `${basePath}/${instructionPath}`;
  try {
    const content = await Deno.readTextFile(fullPath);
    return content.trim() === "";
  } catch {
    return false;
  }
}

/** Get character count of instruction file */
export async function getInstructionCharCount(
  instructionPath: string,
  basePath: string = ".",
): Promise<number> {
  if (!instructionPath) return 0;
  const fullPath = `${basePath}/${instructionPath}`;
  try {
    const content = await Deno.readTextFile(fullPath);
    return content.length;
  } catch {
    return 0;
  }
}

/** Run healthcheck on agents.toml */
export async function healthcheck(
  specs: AgentSpec[],
  basePath: string = ".",
): Promise<HealthcheckIssue[]> {
  const issues: HealthcheckIssue[] = [];

  // Check for missing, empty, and oversized instruction files
  const referencedPaths = new Set<string>();
  for (const agent of specs) {
    if (agent.instruction) {
      referencedPaths.add(agent.instruction);
      const exists = await instructionFileExists(agent.instruction, basePath);
      if (!exists) {
        issues.push({
          type: "missing_file",
          path: agent.instruction,
        });
      } else {
        const isEmpty = await instructionFileEmpty(agent.instruction, basePath);
        if (isEmpty) {
          issues.push({
            type: "empty_file",
            path: agent.instruction,
          });
        } else {
          // Check for oversized files
          const charCount = await getInstructionCharCount(
            agent.instruction,
            basePath,
          );
          if (charCount > MAX_INSTRUCTION_CHARS) {
            issues.push({
              type: "oversized_file",
              path: agent.instruction,
              charCount,
            });
          }
        }
      }
    }
  }

  // Find orphan AGENT.md files
  const foundFiles = await findInstructionFiles(basePath);
  for (const file of foundFiles) {
    if (!referencedPaths.has(file)) {
      issues.push({
        type: "orphan_file",
        path: file,
      });
    }
  }

  return issues;
}

/** Check if a path is a directory */
export async function isDirectory(path: string): Promise<boolean> {
  try {
    const stat = await Deno.stat(path);
    return stat.isDirectory;
  } catch {
    return false;
  }
}

/** Read agents.toml from filesystem */
export async function readAgentsFile(
  basePath: string = ".",
): Promise<AgentSpec[]> {
  const filePath = `${basePath}/${AGENTS_FILE}`;
  try {
    const content = await Deno.readTextFile(filePath);
    return parseAgentsToml(content);
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      throw new Error(
        `${AGENTS_FILE} not found. Run 'designated-agent init' first.`,
      );
    }
    throw error;
  }
}

/** Write agents.toml to filesystem */
export async function writeAgentsFile(
  specs: AgentSpec[],
  basePath: string = ".",
): Promise<void> {
  const filePath = `${basePath}/${AGENTS_FILE}`;
  const content = stringifyAgentsToml(specs);
  await Deno.writeTextFile(filePath, content);
}

/** Initialize .designated-agent directory and agents.toml (idempotent) */
export async function initAgentsFile(
  basePath: string = ".",
): Promise<boolean> {
  const dirPath = `${basePath}/${AGENTS_DIR}`;
  const filePath = `${basePath}/${AGENTS_FILE}`;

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
      await writeAgentsFile([], basePath);
      return true;
    }
    throw error;
  }
}

/** Result of matching a path against agents */
export interface MatchResult {
  agent: AgentSpec;
  matchedPattern: string;
  specificity: number;
}

/**
 * Calculate specificity of a glob pattern.
 * Higher specificity = more path segments before first wildcard.
 * Example: "packages/generators/procedural/**" = 3
 *          "packages/generators/**" = 2
 *          "src/**" = 1
 *          "**\/*_test.ts" = 0
 */
export function calculateSpecificity(pattern: string): number {
  const segments = pattern.split("/");
  let count = 0;
  for (const segment of segments) {
    // Stop counting when we hit a wildcard
    if (
      segment.includes("*") || segment.includes("?") || segment.includes("[")
    ) {
      break;
    }
    count++;
  }
  return count;
}

/**
 * Check if a path matches a glob pattern.
 * Handles trailing slashes by trying both with and without.
 */
export function pathMatchesGlob(path: string, pattern: string): boolean {
  // Convert glob to regex
  const regex = globToRegExp(pattern, {
    extended: true,
    globstar: true,
  });

  // Try the path as-is
  if (regex.test(path)) {
    return true;
  }

  // Try with trailing slash (for directory paths)
  const pathWithSlash = path.endsWith("/") ? path : path + "/";
  if (regex.test(pathWithSlash)) {
    return true;
  }

  // Try without trailing slash
  const pathWithoutSlash = path.replace(/\/+$/, "");
  if (regex.test(pathWithoutSlash)) {
    return true;
  }

  return false;
}

/**
 * Find all agents whose patterns match the given path.
 * Results are sorted by specificity (most specific first).
 */
export function matchAgents(specs: AgentSpec[], path: string): MatchResult[] {
  const results: MatchResult[] = [];

  for (const agent of specs) {
    for (const pattern of agent.paths) {
      if (pathMatchesGlob(path, pattern)) {
        results.push({
          agent,
          matchedPattern: pattern,
          specificity: calculateSpecificity(pattern),
        });
        // Only match once per agent (use first matching pattern)
        break;
      }
    }
  }

  // Sort by specificity descending (most specific first)
  results.sort((a, b) => b.specificity - a.specificity);

  return results;
}
