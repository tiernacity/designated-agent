import { assertEquals, assertStringIncludes } from "@std/assert";

const mainPath = new URL("../main.ts", import.meta.url).pathname;

interface RunResult {
  code: number;
  stdout: string;
  stderr: string;
}

async function runCli(cwd: string, args: string[]): Promise<RunResult> {
  const command = new Deno.Command("deno", {
    args: ["run", "--allow-read", "--allow-write", mainPath, ...args],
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

Deno.test("add - adds an agent, list shows it", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);

    const addResult = await runCli(tempDir, ["add", "test-agent"]);
    assertEquals(addResult.code, 0);
    assertStringIncludes(addResult.stdout, "Added agent 'test-agent'");

    const listResult = await runCli(tempDir, ["list"]);
    assertEquals(listResult.code, 0);
    assertStringIncludes(listResult.stdout, "test-agent");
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
    assertStringIncludes(showResult.stdout, "Paths: (none)");
    assertStringIncludes(showResult.stdout, "Instruction: (none)");
  } finally {
    await Deno.remove(tempDir, { recursive: true });
  }
});

Deno.test("instruct - updates instruction (pass as argument)", async () => {
  const tempDir = await Deno.makeTempDir();
  try {
    await runCli(tempDir, ["init"]);
    await runCli(tempDir, ["add", "test-agent"]);

    const instructResult = await runCli(tempDir, [
      "instruct",
      "test-agent",
      "You are a helpful assistant",
    ]);
    assertEquals(instructResult.code, 0);
    assertStringIncludes(
      instructResult.stdout,
      "Updated instruction for 'test-agent'",
    );

    const showResult = await runCli(tempDir, ["show", "test-agent"]);
    assertStringIncludes(
      showResult.stdout,
      "Instruction: You are a helpful assistant",
    );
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
