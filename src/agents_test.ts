import { assertEquals, assertThrows } from "@std/assert";
import {
  addAgent,
  type AgentSpec,
  getAgent,
  parseAgentsToml,
  removeAgent,
  stringifyAgentsToml,
  updatePaths,
} from "./agents.ts";

// parseAgentsToml tests

Deno.test("parseAgentsToml - empty content returns empty array", () => {
  const result = parseAgentsToml("");
  assertEquals(result, []);
});

Deno.test("parseAgentsToml - single agent", () => {
  const toml = `
[[agents]]
name = "test"
instruction = "src/AGENT.md"
paths = ["src/"]
`;
  const result = parseAgentsToml(toml);
  assertEquals(result, [{
    name: "test",
    instruction: "src/AGENT.md",
    paths: ["src/"],
  }]);
});

Deno.test("parseAgentsToml - multiple agents", () => {
  const toml = `
[[agents]]
name = "first"
instruction = "a/AGENT.md"
paths = ["a/"]

[[agents]]
name = "second"
instruction = "b/AGENT.md"
paths = ["b/", "c/"]
`;
  const result = parseAgentsToml(toml);
  assertEquals(result.length, 2);
  assertEquals(result[0].name, "first");
  assertEquals(result[1].name, "second");
});

// stringifyAgentsToml tests

Deno.test("stringifyAgentsToml - empty array returns comment", () => {
  const result = stringifyAgentsToml([]);
  assertEquals(
    result,
    "# Agent specs - add agents with: designated-agent add <dir> [--name <name>]\n",
  );
});

Deno.test("stringifyAgentsToml - array with agents", () => {
  const specs: AgentSpec[] = [{
    name: "test",
    instruction: "src/AGENT.md",
    paths: ["src/"],
  }];
  const result = stringifyAgentsToml(specs);
  assertEquals(result.includes("[[agents]]"), true);
  assertEquals(result.includes('name = "test"'), true);
  assertEquals(result.includes('instruction = "src/AGENT.md"'), true);
});

// addAgent tests

Deno.test("addAgent - adds new agent", () => {
  const specs: AgentSpec[] = [];
  const result = addAgent(specs, "test", "test/AGENT.md");
  assertEquals(result.length, 1);
  assertEquals(result[0].name, "test");
  assertEquals(result[0].instruction, "test/AGENT.md");
  assertEquals(result[0].paths, []);
});

Deno.test("addAgent - throws on duplicate name", () => {
  const specs: AgentSpec[] = [{
    name: "exists",
    instruction: "exists/AGENT.md",
    paths: [],
  }];
  assertThrows(
    () => addAgent(specs, "exists", "other/AGENT.md"),
    Error,
    "Agent 'exists' already exists",
  );
});

// removeAgent tests

Deno.test("removeAgent - removes agent", () => {
  const specs: AgentSpec[] = [
    { name: "keep", instruction: "keep/AGENT.md", paths: [] },
    { name: "remove", instruction: "remove/AGENT.md", paths: [] },
  ];
  const result = removeAgent(specs, "remove");
  assertEquals(result.length, 1);
  assertEquals(result[0].name, "keep");
});

Deno.test("removeAgent - throws if not found", () => {
  const specs: AgentSpec[] = [];
  assertThrows(
    () => removeAgent(specs, "missing"),
    Error,
    "Agent 'missing' not found",
  );
});

// getAgent tests

Deno.test("getAgent - returns agent", () => {
  const specs: AgentSpec[] = [
    { name: "target", instruction: "target/AGENT.md", paths: ["path/"] },
  ];
  const result = getAgent(specs, "target");
  assertEquals(result.name, "target");
  assertEquals(result.instruction, "target/AGENT.md");
  assertEquals(result.paths, ["path/"]);
});

Deno.test("getAgent - throws if not found", () => {
  const specs: AgentSpec[] = [];
  assertThrows(
    () => getAgent(specs, "missing"),
    Error,
    "Agent 'missing' not found",
  );
});

// updatePaths tests

Deno.test("updatePaths - updates paths", () => {
  const specs: AgentSpec[] = [{
    name: "agent",
    instruction: "agent/AGENT.md",
    paths: ["old/"],
  }];
  const result = updatePaths(specs, "agent", ["new/", "paths/"]);
  assertEquals(result[0].paths, ["new/", "paths/"]);
});

Deno.test("updatePaths - throws if not found", () => {
  const specs: AgentSpec[] = [];
  assertThrows(
    () => updatePaths(specs, "missing", []),
    Error,
    "Agent 'missing' not found",
  );
});
