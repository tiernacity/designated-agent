import { Command } from "@cliffy/command";
import {
  addAgent,
  isDirectory,
  readAgentsFile,
  writeAgentsFile,
} from "../agents.ts";

export const addCommand = new Command()
  .name("add")
  .description("Add a new agent spec for a directory (creates AGENT.md)")
  .arguments("<dir:string>")
  .option(
    "-n, --name <name:string>",
    "Short name for the agent (defaults to directory name)",
  )
  .option(
    "-p, --path <path:string>",
    "Glob pattern for files to include (can be specified multiple times)",
    { collect: true },
  )
  .action(async (options: { name?: string; path?: string[] }, dir: string) => {
    // Validate it's a directory path, not a file
    if (dir.endsWith(".md") || dir.includes(".")) {
      const isDir = await isDirectory(dir);
      if (!isDir) {
        console.error(
          "Error: Please specify a directory path, not a file path.",
        );
        console.error(
          "The AGENT.md file will be created inside the directory.",
        );
        Deno.exit(1);
      }
    }

    // Normalize path (remove trailing slash)
    const normalizedDir = dir.replace(/\/$/, "");
    const instructionPath = `${normalizedDir}/AGENT.md`;

    // Use directory path as name if not provided
    const name = options.name ?? normalizedDir;

    // Use provided paths or default to glob matching all files in directory
    const paths = options.path ?? [`${normalizedDir}/**/*`];

    // Create directory if it doesn't exist
    await Deno.mkdir(normalizedDir, { recursive: true });

    // Create empty AGENT.md file
    await Deno.writeTextFile(instructionPath, "");

    const specs = await readAgentsFile();
    const updated = addAgent(specs, name, instructionPath, paths);
    await writeAgentsFile(updated);

    console.log(`Added agent '${name}'`);
    console.log(`Created: ${instructionPath}`);
    console.log(`Paths: ${paths.join(", ")}`);
  });
