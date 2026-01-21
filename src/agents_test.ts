import { assertEquals, assertThrows } from "@std/assert";
import {
  addAgent,
  type AgentSpec,
  getAgent,
  parseAgentsToml,
  removeAgent,
  stringifyAgentsToml,
  updateInstruction,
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
paths = ["src/"]
instruction = "Test instruction"
`;
  const result = parseAgentsToml(toml);
  assertEquals(result, [
    { name: "test", paths: ["src/"], instruction: "Test instruction" },
  ]);
});

Deno.test("parseAgentsToml - multiple agents", () => {
  const toml = `
[[agents]]
name = "first"
paths = ["a/"]
instruction = "First"

[[agents]]
name = "second"
paths = ["b/", "c/"]
instruction = "Second"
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
    "# Agent specs - add agents with: designated-agent add <name>\n",
  );
});

Deno.test("stringifyAgentsToml - array with agents", () => {
  const specs: AgentSpec[] = [
    { name: "test", paths: ["src/"], instruction: "Test" },
  ];
  const result = stringifyAgentsToml(specs);
  // Verify it contains the agent data
  assertEquals(result.includes("[[agents]]"), true);
  assertEquals(result.includes('name = "test"'), true);
});

// addAgent tests

Deno.test("addAgent - adds new agent", () => {
  const specs: AgentSpec[] = [];
  const result = addAgent(specs, "new-agent");
  assertEquals(result.length, 1);
  assertEquals(result[0].name, "new-agent");
  assertEquals(result[0].paths, []);
  assertEquals(result[0].instruction, "");
});

Deno.test("addAgent - throws on duplicate", () => {
  const specs: AgentSpec[] = [{ name: "exists", paths: [], instruction: "" }];
  assertThrows(
    () => addAgent(specs, "exists"),
    Error,
    "Agent 'exists' already exists",
  );
});

// removeAgent tests

Deno.test("removeAgent - removes agent", () => {
  const specs: AgentSpec[] = [
    { name: "keep", paths: [], instruction: "" },
    { name: "remove", paths: [], instruction: "" },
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
    { name: "target", paths: ["path/"], instruction: "inst" },
  ];
  const result = getAgent(specs, "target");
  assertEquals(result.name, "target");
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

// updateInstruction tests

Deno.test("updateInstruction - updates instruction", () => {
  const specs: AgentSpec[] = [
    { name: "agent", paths: [], instruction: "old" },
  ];
  const result = updateInstruction(specs, "agent", "new instruction");
  assertEquals(result[0].instruction, "new instruction");
});

Deno.test("updateInstruction - throws if not found", () => {
  const specs: AgentSpec[] = [];
  assertThrows(
    () => updateInstruction(specs, "missing", "text"),
    Error,
    "Agent 'missing' not found",
  );
});

// updatePaths tests

Deno.test("updatePaths - updates paths", () => {
  const specs: AgentSpec[] = [
    { name: "agent", paths: ["old/"], instruction: "" },
  ];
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
