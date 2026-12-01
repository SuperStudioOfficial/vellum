import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ConfigError } from './config-error.js';
import { DEFAULT_CONFIG } from './defaults.js';
import type { BuildTarget, VellumConfig } from './types.js';

export const CONFIG_FILE_NAME = 'vellum.config.json';

export function resolveConfigPath(projectDir: string): string {
  return path.join(projectDir, CONFIG_FILE_NAME);
}

export async function readConfig(projectDir: string): Promise<VellumConfig> {
  const filePath = resolveConfigPath(projectDir);
  let raw: string;
  try {
    raw = await readFile(filePath, 'utf8');
  } catch {
    throw new ConfigError(`Cannot read ${CONFIG_FILE_NAME}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ConfigError(`${CONFIG_FILE_NAME} is not valid JSON`);
  }

  return normalizeConfig(parsed);
}

export function normalizeConfig(input: unknown): VellumConfig {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new ConfigError(`${CONFIG_FILE_NAME} must contain an object`);
  }

  const record = input as Record<string, unknown>;
  return {
    namespace: readString(record, 'namespace', DEFAULT_CONFIG.namespace),
    inputDir: readString(record, 'inputDir', DEFAULT_CONFIG.inputDir),
    targets: readTargets(record),
    bedrockResourcePackDir: readString(
      record,
      'bedrockResourcePackDir',
      DEFAULT_CONFIG.bedrockResourcePackDir,
    ),
    bedrockBehaviorPackDir: readString(
      record,
      'bedrockBehaviorPackDir',
      DEFAULT_CONFIG.bedrockBehaviorPackDir,
    ),
    javaAssetsDir: readString(record, 'javaAssetsDir', DEFAULT_CONFIG.javaAssetsDir),
  };
}

function readString(record: Record<string, unknown>, key: string, fallback: string): string {
  const value = record[key];
  if (value === undefined) {
    return fallback;
  }
  if (typeof value !== 'string' || value.length === 0) {
    throw new ConfigError(`Invalid "${key}" in ${CONFIG_FILE_NAME}`);
  }
  return value;
}

function readTargets(record: Record<string, unknown>): readonly BuildTarget[] {
  const value = record.targets ?? DEFAULT_CONFIG.targets;
  if (!Array.isArray(value)) {
    throw new ConfigError(`Invalid "targets" in ${CONFIG_FILE_NAME}`);
  }
  return value.map((entry) => {
    if (entry !== 'bedrock' && entry !== 'ir') {
      throw new ConfigError(`Invalid build target "${String(entry)}"`);
    }
    return entry;
  });
}
