import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { compileVlmToAst, type VellumDocument } from '@vellum-ui/core';
import { compileToBedrock } from '@vellum-ui/compiler-bedrock';
import type { VellumConfig } from '../config/index.js';
import { buildUniversalIr, serializeUniversalIr } from '../ir/index.js';
import type { BuildResult } from './build-result.js';
import { discoverVlmFiles } from './discover.js';
import { resolveFromProject } from './paths.js';

export interface BuildOptions {
  readonly projectDir: string;
  readonly config: VellumConfig;
}

export async function buildCommand(options: BuildOptions): Promise<BuildResult> {
  const sources = await discoverVlmFiles(resolveFromProject(options.projectDir, options.config.inputDir));
  const writtenFiles: string[] = [];
  const definitions: Record<string, string> = {};

  for (const sourcePath of sources) {
    const source = await readFile(sourcePath, 'utf8');
    const document = compileVlmToAst(source);
    const baseName = path.basename(sourcePath, '.vlm');

    if (options.config.targets.includes('bedrock')) {
      writtenFiles.push(...(await writeBedrockOutputs(options, document, baseName)));
      definitions[`${options.config.namespace}_${baseName}`] =
        `${options.config.namespace}/${baseName}_ui`;
    }

    if (options.config.targets.includes('ir')) {
      writtenFiles.push(await writeIrOutput(options, document, baseName));
    }
  }

  if (options.config.targets.includes('bedrock') && sources.length > 0) {
    writtenFiles.push(await writeDefinitionsRegistry(options, definitions));
  }

  return { sources, writtenFiles };
}

async function writeBedrockOutputs(
  options: BuildOptions,
  document: VellumDocument,
  baseName: string,
): Promise<readonly string[]> {
  const output = compileToBedrock(document, options.config.namespace);
  const resourcePackDir = resolveFromProject(
    options.projectDir,
    options.config.bedrockResourcePackDir,
  );
  const behaviorPackDir = resolveFromProject(
    options.projectDir,
    options.config.bedrockBehaviorPackDir,
  );
  await mkdir(resourcePackDir, { recursive: true });
  await mkdir(behaviorPackDir, { recursive: true });

  const uiPath = path.join(resourcePackDir, `${baseName}_ui.json`);
  const bridgePath = path.join(behaviorPackDir, `${baseName}.bridge.ts`);
  await writeFile(uiPath, `${output.uiJson}\n`, 'utf8');
  await writeFile(bridgePath, output.scriptBridge, 'utf8');
  return [uiPath, bridgePath];
}

async function writeIrOutput(
  options: BuildOptions,
  document: VellumDocument,
  baseName: string,
): Promise<string> {
  const ir = buildUniversalIr(document, options.config.namespace, baseName);
  const assetsDir = resolveFromProject(options.projectDir, options.config.javaAssetsDir);
  await mkdir(assetsDir, { recursive: true });

  const filePath = path.join(assetsDir, `${baseName}.vlm.ir.json`);
  await writeFile(filePath, serializeUniversalIr(ir), 'utf8');
  return filePath;
}

async function writeDefinitionsRegistry(options: BuildOptions, definitions: Record<string, string>): Promise<string> {
  const resourcePackDir = resolveFromProject(
    options.projectDir,
    options.config.bedrockResourcePackDir,
  );
  await mkdir(resourcePackDir, { recursive: true });

  const filePath = path.join(resourcePackDir, '_ui_defs.json');
  await writeFile(filePath, `${JSON.stringify(definitions, null, 2)}\n`, 'utf8');
  return filePath;
}
