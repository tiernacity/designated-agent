import { parse, stringify } from "@std/toml";

/** Agent spec configuration */
export interface AgentSpec {
  name: string;
  paths: string[];
  instruction: string;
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
    return "# Agent specs - add agents with: designated-agent add <name>\n";
  }
  return stringify({ agents: specs });
}

/** Add a new agent spec with empty defaults */
export function addAgent(specs: AgentSpec[], name: string): AgentSpec[] {
  if (specs.some((s) => s.name === name)) {
    throw new Error(`Agent '${name}' already exists`);
  }
  return [...specs, { name, paths: [], instruction: "" }];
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

/** Update an agent's instruction */
export function updateInstruction(
  specs: AgentSpec[],
  name: string,
  instruction: string,
): AgentSpec[] {
  const index = specs.findIndex((s) => s.name === name);
  if (index === -1) {
    throw new Error(`Agent '${name}' not found`);
  }
  const updated = [...specs];
  updated[index] = { ...specs[index], instruction };
  return updated;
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
export async function initAgentsFile(basePath: string = "."): Promise<boolean> {
  const dirPath = `${basePath}/${AGENTS_DIR}`;
  const filePath = `${basePath}/${AGENTS_FILE}`;

  // Create directory if needed
  try {
    await Deno.mkdir(dirPath, { recursive: true });
  } catch (error) {
    if (!(error instanceof Deno.errors.AlreadyExists)) {
      throw error;
    }
  }

  // Create file only if it doesn't exist
  try {
    await Deno.stat(filePath);
    return false; // Already exists
  } catch (error) {
    if (error instanceof Deno.errors.NotFound) {
      await writeAgentsFile([], basePath);
      return true; // Created
    }
    throw error;
  }
}
