import path from 'node:path';

export function resolveFromProject(projectDir: string, configuredPath: string): string {
  return path.isAbsolute(configuredPath) ? configuredPath : path.resolve(projectDir, configuredPath);
}
