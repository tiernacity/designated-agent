import { assertEquals, assertThrows } from "@std/assert";
import {
  addAgent,
  type AgentSpec,
  calculateSpecificity,
  defaultDescription,
  getAgent,
  matchAgents,
  parseAgentsToml,
  pathMatchesGlob,
  removeAgent,
  stringifyAgentsToml,
  updateDescription,
  updatePaths,
  updateReadingList,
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
    description: "Work on files in src/",
    instruction: "src/AGENT.md",
    paths: ["src/"],
    required_reading: [],
  }]);
});

Deno.test("parseAgentsToml - agent with required_reading", () => {
  const toml = `
[[agents]]
name = "test"
instruction = "src/AGENT.md"
paths = ["src/"]
required_reading = ["docs/design.md", "docs/api.md"]
`;
  const result = parseAgentsToml(toml);
  assertEquals(result, [{
    name: "test",
    description: "Work on files in src/",
    instruction: "src/AGENT.md",
    paths: ["src/"],
    required_reading: ["docs/design.md", "docs/api.md"],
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
  assertEquals(result[0].required_reading, []);
  assertEquals(result[1].name, "second");
  assertEquals(result[1].required_reading, []);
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
    description: "Work on files in src/",
    instruction: "src/AGENT.md",
    paths: ["src/"],
    required_reading: [],
  }];
  const result = stringifyAgentsToml(specs);
  assertEquals(result.includes("[[agents]]"), true);
  assertEquals(result.includes('name = "test"'), true);
  assertEquals(result.includes('instruction = "src/AGENT.md"'), true);
});

Deno.test("stringifyAgentsToml - includes required_reading", () => {
  const specs: AgentSpec[] = [{
    name: "test",
    description: "Work on files in src/",
    instruction: "src/AGENT.md",
    paths: ["src/"],
    required_reading: ["docs/design.md"],
  }];
  const result = stringifyAgentsToml(specs);
  assertEquals(result.includes("required_reading"), true);
  assertEquals(result.includes("docs/design.md"), true);
});

// addAgent tests

Deno.test("addAgent - adds new agent", () => {
  const specs: AgentSpec[] = [];
  const result = addAgent(specs, "test", "test/AGENT.md");
  assertEquals(result.length, 1);
  assertEquals(result[0].name, "test");
  assertEquals(result[0].description, "Work on files in test/");
  assertEquals(result[0].instruction, "test/AGENT.md");
  assertEquals(result[0].paths, []);
  assertEquals(result[0].required_reading, []);
});

Deno.test("addAgent - adds agent with required_reading", () => {
  const specs: AgentSpec[] = [];
  const result = addAgent(specs, "test", "test/AGENT.md", ["src/**"], [
    "docs/design.md",
  ]);
  assertEquals(result.length, 1);
  assertEquals(result[0].required_reading, ["docs/design.md"]);
});

Deno.test("addAgent - throws on duplicate name", () => {
  const specs: AgentSpec[] = [{
    name: "exists",
    description: "Work on files in exists/",
    instruction: "exists/AGENT.md",
    paths: [],
    required_reading: [],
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
    {
      name: "keep",
      description: "Work on files in keep/",
      instruction: "keep/AGENT.md",
      paths: [],
      required_reading: [],
    },
    {
      name: "remove",
      description: "Work on files in remove/",
      instruction: "remove/AGENT.md",
      paths: [],
      required_reading: [],
    },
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
    {
      name: "target",
      description: "Work on files in target/",
      instruction: "target/AGENT.md",
      paths: ["path/"],
      required_reading: [],
    },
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
    description: "Work on files in agent/",
    instruction: "agent/AGENT.md",
    paths: ["old/"],
    required_reading: [],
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

// updateReadingList tests

Deno.test("updateReadingList - updates reading list", () => {
  const specs: AgentSpec[] = [{
    name: "agent",
    description: "Work on files in agent/",
    instruction: "agent/AGENT.md",
    paths: ["src/"],
    required_reading: [],
  }];
  const result = updateReadingList(specs, "agent", [
    "docs/design.md",
    "docs/api.md",
  ]);
  assertEquals(result[0].required_reading, ["docs/design.md", "docs/api.md"]);
});

Deno.test("updateReadingList - clears reading list", () => {
  const specs: AgentSpec[] = [{
    name: "agent",
    description: "Work on files in agent/",
    instruction: "agent/AGENT.md",
    paths: ["src/"],
    required_reading: ["docs/old.md"],
  }];
  const result = updateReadingList(specs, "agent", []);
  assertEquals(result[0].required_reading, []);
});

Deno.test("updateReadingList - throws if not found", () => {
  const specs: AgentSpec[] = [];
  assertThrows(
    () => updateReadingList(specs, "missing", []),
    Error,
    "Agent 'missing' not found",
  );
});

// calculateSpecificity tests

Deno.test("calculateSpecificity - counts segments before wildcard", () => {
  assertEquals(calculateSpecificity("src/**"), 1);
  assertEquals(calculateSpecificity("src/commands/**"), 2);
  assertEquals(calculateSpecificity("packages/generators/procedural/**"), 3);
});

Deno.test("calculateSpecificity - zero for leading wildcard", () => {
  assertEquals(calculateSpecificity("**/*_test.ts"), 0);
  assertEquals(calculateSpecificity("**/AGENT.md"), 0);
});

Deno.test("calculateSpecificity - handles single wildcard", () => {
  assertEquals(calculateSpecificity("src/*.ts"), 1);
  assertEquals(calculateSpecificity("*.md"), 0);
});

Deno.test("calculateSpecificity - handles bracket patterns", () => {
  assertEquals(calculateSpecificity("src/[abc]/**"), 1);
});

// pathMatchesGlob tests

Deno.test("pathMatchesGlob - matches simple glob", () => {
  assertEquals(pathMatchesGlob("src/foo.ts", "src/**"), true);
  assertEquals(pathMatchesGlob("src/commands/bar.ts", "src/**"), true);
  assertEquals(pathMatchesGlob("other/foo.ts", "src/**"), false);
});

Deno.test("pathMatchesGlob - matches nested glob", () => {
  assertEquals(
    pathMatchesGlob("src/commands/init.ts", "src/commands/**"),
    true,
  );
  assertEquals(pathMatchesGlob("src/agents.ts", "src/commands/**"), false);
});

Deno.test("pathMatchesGlob - matches suffix pattern", () => {
  assertEquals(pathMatchesGlob("src/agents_test.ts", "**/*_test.ts"), true);
  assertEquals(pathMatchesGlob("src/agents.ts", "**/*_test.ts"), false);
});

Deno.test("pathMatchesGlob - handles directory paths", () => {
  assertEquals(pathMatchesGlob("src/commands/", "src/commands/**"), true);
  assertEquals(pathMatchesGlob("src/commands", "src/commands/**"), true);
});

Deno.test("pathMatchesGlob - handles trailing slashes in pattern", () => {
  assertEquals(pathMatchesGlob("src/foo.ts", "src/**/"), true);
});

// updateDescription tests

Deno.test("updateDescription - updates description", () => {
  const specs: AgentSpec[] = [{
    name: "agent",
    description: "Old description",
    instruction: "agent/AGENT.md",
    paths: ["src/"],
    required_reading: [],
  }];
  const result = updateDescription(specs, "agent", "New custom description");
  assertEquals(result[0].description, "New custom description");
});

Deno.test("updateDescription - throws if not found", () => {
  const specs: AgentSpec[] = [];
  assertThrows(
    () => updateDescription(specs, "missing", "desc"),
    Error,
    "Agent 'missing' not found",
  );
});

// defaultDescription tests

Deno.test("defaultDescription - generates from instruction path", () => {
  assertEquals(defaultDescription("src/AGENT.md"), "Work on files in src/");
  assertEquals(
    defaultDescription("src/commands/AGENT.md"),
    "Work on files in src/commands/",
  );
});

// matchAgents tests

Deno.test("matchAgents - returns empty for no match", () => {
  const specs: AgentSpec[] = [
    {
      name: "src",
      description: "Work on files in src/",
      instruction: "src/AGENT.md",
      paths: ["src/**"],
      required_reading: [],
    },
  ];
  const result = matchAgents(specs, "other/file.ts");
  assertEquals(result.length, 0);
});

Deno.test("matchAgents - returns single match", () => {
  const specs: AgentSpec[] = [
    {
      name: "src",
      description: "Work on files in src/",
      instruction: "src/AGENT.md",
      paths: ["src/**"],
      required_reading: [],
    },
  ];
  const result = matchAgents(specs, "src/file.ts");
  assertEquals(result.length, 1);
  assertEquals(result[0].agent.name, "src");
});

Deno.test("matchAgents - returns multiple matches sorted by specificity", () => {
  const specs: AgentSpec[] = [
    {
      name: "core",
      description: "Work on files in src/",
      instruction: "src/AGENT.md",
      paths: ["src/**"],
      required_reading: [],
    },
    {
      name: "commands",
      description: "Work on files in src/commands/",
      instruction: "src/commands/AGENT.md",
      paths: ["src/commands/**"],
      required_reading: [],
    },
  ];
  const result = matchAgents(specs, "src/commands/init.ts");
  assertEquals(result.length, 2);
  assertEquals(result[0].agent.name, "commands"); // more specific
  assertEquals(result[1].agent.name, "core");
});

Deno.test("matchAgents - handles multiple patterns per agent", () => {
  const specs: AgentSpec[] = [
    {
      name: "cli",
      description: "Work on files in cli/",
      instruction: "cli/AGENT.md",
      paths: ["src/commands/**", "main.ts"],
      required_reading: [],
    },
  ];
  assertEquals(matchAgents(specs, "src/commands/init.ts").length, 1);
  assertEquals(matchAgents(specs, "main.ts").length, 1);
  assertEquals(matchAgents(specs, "src/agents.ts").length, 0);
});

Deno.test("matchAgents - deep hierarchy specificity", () => {
  const specs: AgentSpec[] = [
    {
      name: "generators",
      description: "Work on files in g/",
      instruction: "g/AGENT.md",
      paths: ["packages/generators/**"],
      required_reading: [],
    },
    {
      name: "procedural",
      description: "Work on files in p/",
      instruction: "p/AGENT.md",
      paths: ["packages/generators/procedural/**"],
      required_reading: [],
    },
  ];
  const result = matchAgents(specs, "packages/generators/procedural/sketch.ts");
  assertEquals(result.length, 2);
  assertEquals(result[0].agent.name, "procedural"); // specificity 3
  assertEquals(result[1].agent.name, "generators"); // specificity 2
});

Deno.test("matchAgents - suffix pattern has low specificity", () => {
  const specs: AgentSpec[] = [
    {
      name: "core",
      description: "Work on files in src/",
      instruction: "src/AGENT.md",
      paths: ["src/**"],
      required_reading: [],
    },
    {
      name: "tests",
      description: "Work on files in tests/",
      instruction: "tests/AGENT.md",
      paths: ["**/*_test.ts"],
      required_reading: [],
    },
  ];
  const result = matchAgents(specs, "src/agents_test.ts");
  assertEquals(result.length, 2);
  assertEquals(result[0].agent.name, "core"); // specificity 1
  assertEquals(result[1].agent.name, "tests"); // specificity 0
});
