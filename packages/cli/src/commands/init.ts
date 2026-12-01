import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { writeDefaultConfig } from '../config/index.js';
import { resolveFromProject } from './paths.js';
import { MAIN_HUD_TEMPLATE } from './templates/main-hud.js';
import type { CommandResult } from './types.js';

export interface InitOptions {
  readonly projectDir: string;
}

export async function initCommand(options: InitOptions): Promise<CommandResult> {
  const uiDir = resolveFromProject(options.projectDir, 'ui');
  await mkdir(uiDir, { recursive: true });
  await writeIfAbsent(path.join(uiDir, 'main_hud.vlm'), MAIN_HUD_TEMPLATE);
  await writeDefaultConfig(options.projectDir);
  return { message: `Initialized vellum project in ${options.projectDir}` };
}

async function writeIfAbsent(filePath: string, content: string): Promise<void> {
  try {
    await access(filePath);
    return;
  } catch {
    await writeFile(filePath, content, 'utf8');
  }
}
