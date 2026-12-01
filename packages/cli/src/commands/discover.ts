import { readdir } from 'node:fs/promises';
import path from 'node:path';

export async function discoverVlmFiles(directory: string): Promise<readonly string[]> {
  const files: string[] = [];
  await walk(directory, files);
  return files;
}

async function walk(directory: string, files: string[]): Promise<void> {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }

  const sorted = [...entries].sort((left, right) => left.name.localeCompare(right.name));
  for (const entry of sorted) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(fullPath, files);
      continue;
    }
    if (entry.isFile() && entry.name.endsWith('.vlm')) {
      files.push(fullPath);
    }
  }
}
