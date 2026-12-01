#!/usr/bin/env node
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildCommand, initCommand, watchCommand } from './commands/index.js';
import { readConfig } from './config/index.js';

const USAGE = `vellum <command> [--dir <path>]

Commands:
  init    Create vellum.config.json and ui/main_hud.vlm
  build   Compile all .vlm files into Bedrock and IR outputs
  watch   Rebuild on .vlm changes
  help    Show this message
`;

interface CliArgs {
  readonly command: string;
  readonly projectDir: string;
}

function parseCliArgs(argv: readonly string[]): CliArgs {
  let command = 'help';
  let projectDir = process.cwd();

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index] as string;
    if (argument === '--dir') {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error('Missing value for --dir');
      }
      projectDir = path.resolve(value);
      index += 1;
      continue;
    }
    if (argument.startsWith('-')) {
      throw new Error(`Unknown option "${argument}"`);
    }
    command = argument;
  }

  return { command, projectDir };
}

export async function runCli(argv: readonly string[]): Promise<void> {
  const args = parseCliArgs(argv);

  switch (args.command) {
    case 'init': {
      const result = await initCommand({ projectDir: args.projectDir });
      console.log(result.message);
      return;
    }
    case 'build': {
      const config = await readConfig(args.projectDir);
      const result = await buildCommand({ projectDir: args.projectDir, config });
      console.log(`Built ${result.sources.length} screen(s), wrote ${result.writtenFiles.length} file(s).`);
      return;
    }
    case 'watch': {
      const config = await readConfig(args.projectDir);
      const initial = await buildCommand({ projectDir: args.projectDir, config });
      console.log(`Watching ${config.inputDir} with ${initial.sources.length} screen(s).`);
      watchCommand({
        projectDir: args.projectDir,
        config,
        onBuild: (result) => console.log(`Rebuilt ${result.sources.length} screen(s).`),
        onError: (error) => console.error(error instanceof Error ? error.message : String(error)),
      });
      return;
    }
    case 'help':
      console.log(USAGE);
      return;
    default:
      console.error(`Unknown command "${args.command}"`);
      console.log(USAGE);
      process.exitCode = 1;
  }
}

function isEntryPoint(entryPoint: string | undefined): boolean {
  if (entryPoint === undefined) {
    return false;
  }
  const candidates = [entryPoint];
  try {
    candidates.push(realpathSync(entryPoint));
  } catch {
    return import.meta.url === pathToFileURL(entryPoint).href;
  }
  return candidates.some((candidate) => import.meta.url === pathToFileURL(candidate).href);
}

const entryPoint = process.argv[1];
if (isEntryPoint(entryPoint)) {
  runCli(process.argv.slice(2)).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
