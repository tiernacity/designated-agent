import { assertEquals, assertStringIncludes } from "@std/assert";

const mainPath = new URL("../main.ts", import.meta.url).pathname;

interface RunResult {
  code: number;
  stdout: string;
  stderr: string;
}

async function runCli(cwd: string, args: string[]): Promise<RunResult> {
  const command = new Deno.Command("deno", {
    args: [
      "run",
      "--allow-read",
      "--allow-write",
      "--allow-run",
      mainPath,
      ...args,
    ],
    cwd,
    stdout: "piped",
    stderr: "piped",
  });

  const { code, stdout, stderr } = await command.output();
  return {
    code,
    stdout: new TextDecoder().decode(stdout),
    stderr: new TextDecoder().decode(stderr),
  };
}

Deno.test("init - creates .designated-agent/agents.toml", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    const result = await runCli(tempDir, ["init"]);

    assertEquals(result.code, 0);
    assertStringIncludes(
      result.stdout,
      "Created .designated-agent/agents.toml",
    );

    // Verify file exists
    const stat = await Deno.stat(`${tempDir}/.designated-agent/agents.toml`);
    assertEquals(stat.isFile, true);
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("init - idempotent (second run says already exists)", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    // First init
    await runCli(tempDir, ["init"]);

    // Second init
    const result = await runCli(tempDir, ["init"]);

    assertEquals(result.code, 0);
    assertStringIncludes(result.stdout, "already exists");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("add - adds agent with default name from full path", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);

    const addResult = await runCli(tempDir, ["add", "src/test-agent"]);
    assertEquals(addResult.code, 0);
    assertStringIncludes(addResult.stdout, "Added agent 'src/test-agent'");
    assertStringIncludes(addResult.stdout, "Created: src/test-agent/AGENT.md");

    // Verify instruction file was created
    const stat = await Deno.stat(`${tempDir}/src/test-agent/AGENT.md`);
    assertEquals(stat.isFile, true);

    const listResult = await runCli(tempDir, ["list"]);
    assertEquals(listResult.code, 0);
    assertStringIncludes(listResult.stdout, "src/test-agent [src/test-agent/]");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("add - accepts custom name with --name flag", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);

    const addResult = await runCli(tempDir, [
      "add",
      "src/agents/reviewer",
      "--name",
      "review",
    ]);
    assertEquals(addResult.code, 0);
    assertStringIncludes(addResult.stdout, "Added agent 'review'");

    const listResult = await runCli(tempDir, ["list"]);
    assertStringIncludes(listResult.stdout, "review [src/agents/reviewer/]");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("add - rejects file paths", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);

    const addResult = await runCli(tempDir, ["add", "test.md"]);
    assertEquals(addResult.code, 1);
    assertStringIncludes(
      addResult.stderr,
      "Please specify a directory path, not a file path",
    );
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("remove - removes an agent", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "test-agent"]);

    const removeResult = await runCli(tempDir, ["remove", "test-agent"]);
    assertEquals(removeResult.code, 0);
    assertStringIncludes(removeResult.stdout, "Removed agent 'test-agent'");

    const listResult = await runCli(tempDir, ["list"]);
    assertEquals(listResult.code, 0);
    assertStringIncludes(listResult.stdout, "No agents defined");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("show - displays agent details", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "test-agent"]);

    const showResult = await runCli(tempDir, ["show", "test-agent"]);
    assertEquals(showResult.code, 0);
    assertStringIncludes(showResult.stdout, "Name: test-agent");
    assertStringIncludes(showResult.stdout, "Instruction: test-agent/AGENT.md");
    assertStringIncludes(showResult.stdout, "Paths: test-agent/**/*");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("instruct - writes content to AGENT.md file", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "test-agent"]);

    const instructResult = await runCli(tempDir, [
      "instruct",
      "test-agent",
      "You are a helpful assistant.",
    ]);
    assertEquals(instructResult.code, 0);
    assertStringIncludes(instructResult.stdout, "Updated test-agent/AGENT.md");

    // Verify content was written
    const content = await Deno.readTextFile(
      `${tempDir}/test-agent/AGENT.md`,
    );
    assertEquals(content, "You are a helpful assistant.");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("paths - updates paths", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "test-agent"]);

    const pathsResult = await runCli(tempDir, [
      "paths",
      "test-agent",
      "src/",
      "lib/",
    ]);
    assertEquals(pathsResult.code, 0);
    assertStringIncludes(pathsResult.stdout, "Updated paths for 'test-agent'");

    const showResult = await runCli(tempDir, ["show", "test-agent"]);
    assertStringIncludes(showResult.stdout, "Paths: src/, lib/");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

// Healthcheck tests

Deno.test("healthcheck - succeeds when all files present and non-empty", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "test-agent"]);

    // Write content to the instruction file
    await Deno.writeTextFile(
      `${tempDir}/test-agent/AGENT.md`,
      "Some instructions",
    );

    const result = await runCli(tempDir, ["healthcheck"]);
    assertEquals(result.code, 0);
    // Shows INFO about no reading list, but still passes
    assertStringIncludes(result.stdout, "INFO - suggestions for improvement:");
    assertStringIncludes(result.stdout, "Agents without required reading");
    assertStringIncludes(result.stdout, "All checks passed");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("healthcheck - reports empty instruction files as warning", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "test-agent"]);
    // File is created empty by add command

    const result = await runCli(tempDir, ["healthcheck"]);
    // Warnings don't cause exit code 1
    assertEquals(result.code, 0);
    assertStringIncludes(result.stdout, "WARNINGS - consider addressing");
    assertStringIncludes(result.stdout, "Empty:");
    assertStringIncludes(result.stdout, "test-agent/AGENT.md");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("healthcheck - reports missing instruction files as error", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "test-agent"]);

    // Delete the instruction file
    await Deno.remove(`${tempDir}/test-agent/AGENT.md`);

    const result = await runCli(tempDir, ["healthcheck"]);
    // Missing files are errors - exit code 1
    assertEquals(result.code, 1);
    assertStringIncludes(result.stdout, "ERRORS - address these now");
    assertStringIncludes(result.stdout, "Missing:");
    assertStringIncludes(result.stdout, "test-agent/AGENT.md");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("healthcheck - reports orphan AGENT.md files as warning", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);

    // Create an orphan AGENT.md file
    await Deno.mkdir(`${tempDir}/orphan`, { recursive: true });
    await Deno.writeTextFile(`${tempDir}/orphan/AGENT.md`, "Orphan content");

    const result = await runCli(tempDir, ["healthcheck"]);
    // Warnings don't cause exit code 1
    assertEquals(result.code, 0);
    assertStringIncludes(result.stdout, "WARNINGS - consider addressing");
    assertStringIncludes(result.stdout, "Orphan:");
    assertStringIncludes(result.stdout, "orphan/AGENT.md");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

// Match command tests

Deno.test("match - returns matching agent", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "src"]);
    await runCli(tempDir, ["paths", "src", "src/**"]);

    const result = await runCli(tempDir, ["match", "src/file.ts"]);
    assertEquals(result.code, 0);
    assertEquals(result.stdout.trim(), "src");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("match - returns empty for no match", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "src"]);
    await runCli(tempDir, ["paths", "src", "src/**"]);

    const result = await runCli(tempDir, ["match", "other/file.ts"]);
    assertEquals(result.code, 0);
    assertEquals(result.stdout, "No matching agent for other/file.ts\n");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("match - returns multiple matches sorted by specificity", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "core", "--name", "core"]);
    await runCli(tempDir, ["paths", "core", "src/**"]);
    await runCli(tempDir, ["add", "commands", "--name", "commands"]);
    await runCli(tempDir, ["paths", "commands", "src/commands/**"]);

    const result = await runCli(tempDir, ["match", "src/commands/init.ts"]);
    assertEquals(result.code, 0);
    const lines = result.stdout.trim().split("\n");
    assertEquals(lines.length, 2);
    assertEquals(lines[0], "commands"); // more specific
    assertEquals(lines[1], "core");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("match --verbose - shows details", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "src"]);
    await runCli(tempDir, ["paths", "src", "src/**"]);

    const result = await runCli(tempDir, ["match", "--verbose", "src/file.ts"]);
    assertEquals(result.code, 0);
    assertStringIncludes(result.stdout, "src (specificity: 1)");
    assertStringIncludes(result.stdout, "instruction: src/AGENT.md");
    assertStringIncludes(result.stdout, "matched: src/**");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

// Integrate/deintegrate tests

Deno.test("integrate - creates rules and command files", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    const result = await runCli(tempDir, ["integrate"]);

    assertEquals(result.code, 0);
    assertStringIncludes(
      result.stdout,
      "Created .claude/rules/designated-agent.md",
    );
    assertStringIncludes(
      result.stdout,
      "Created .claude/commands/da-check.md",
    );

    // Verify rules file exists
    const rulesStat = await Deno.stat(
      `${tempDir}/.claude/rules/designated-agent.md`,
    );
    assertEquals(rulesStat.isFile, true);

    // Verify command file exists
    const commandStat = await Deno.stat(
      `${tempDir}/.claude/commands/da-check.md`,
    );
    assertEquals(commandStat.isFile, true);

    // Verify rules content
    const rulesContent = await Deno.readTextFile(
      `${tempDir}/.claude/rules/designated-agent.md`,
    );
    assertStringIncludes(rulesContent, "Designated Agent");
    assertStringIncludes(rulesContent, "designated-agent match");

    // Verify command content
    const commandContent = await Deno.readTextFile(
      `${tempDir}/.claude/commands/da-check.md`,
    );
    assertStringIncludes(commandContent, "healthcheck");
    assertStringIncludes(commandContent, "--agent-guidance");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("integrate - idempotent (second run says already exists)", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["integrate"]);
    const result = await runCli(tempDir, ["integrate"]);

    assertEquals(result.code, 0);
    assertStringIncludes(result.stdout, "already exists");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("deintegrate - removes rules and command files", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    // First integrate
    await runCli(tempDir, ["integrate"]);

    // Verify files exist
    const rulesStat = await Deno.stat(
      `${tempDir}/.claude/rules/designated-agent.md`,
    );
    assertEquals(rulesStat.isFile, true);
    const commandStat = await Deno.stat(
      `${tempDir}/.claude/commands/da-check.md`,
    );
    assertEquals(commandStat.isFile, true);

    // Deintegrate
    const result = await runCli(tempDir, ["deintegrate"]);
    assertEquals(result.code, 0);
    assertStringIncludes(
      result.stdout,
      "Removed .claude/rules/designated-agent.md",
    );
    assertStringIncludes(
      result.stdout,
      "Removed .claude/commands/da-check.md",
    );

    // Verify rules file is gone
    try {
      await Deno.stat(`${tempDir}/.claude/rules/designated-agent.md`);
      throw new Error("Rules file should not exist");
    } catch (error) {
      assertEquals(error instanceof Deno.errors.NotFound, true);
    }

    // Verify command file is gone
    try {
      await Deno.stat(`${tempDir}/.claude/commands/da-check.md`);
      throw new Error("Command file should not exist");
    } catch (error) {
      assertEquals(error instanceof Deno.errors.NotFound, true);
    }
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("deintegrate - reports when file does not exist", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    const result = await runCli(tempDir, ["deintegrate"]);

    assertEquals(result.code, 0);
    assertStringIncludes(result.stdout, "does not exist");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});
