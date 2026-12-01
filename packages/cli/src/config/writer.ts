import { access, writeFile } from 'node:fs/promises';
import { DEFAULT_CONFIG } from './defaults.js';
import { resolveConfigPath } from './reader.js';

export async function writeDefaultConfig(projectDir: string, overwrite = false): Promise<void> {
  const filePath = resolveConfigPath(projectDir);
  if (!overwrite) {
    try {
      await access(filePath);
      return;
    } catch {
      await writeFile(filePath, `${JSON.stringify(DEFAULT_CONFIG, null, 2)}\n`, 'utf8');
      return;
    }
  }
  await writeFile(filePath, `${JSON.stringify(DEFAULT_CONFIG, null, 2)}\n`, 'utf8');
}
