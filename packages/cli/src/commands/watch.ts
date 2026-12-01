import { watch as fsWatch, type FSWatcher } from 'node:fs';
import type { VellumConfig } from '../config/index.js';
import { buildCommand } from './build.js';
import type { BuildResult } from './build-result.js';
import { resolveFromProject } from './paths.js';

const DEBOUNCE_MS = 80;

export interface WatchOptions {
  readonly projectDir: string;
  readonly config: VellumConfig;
  readonly onBuild: (result: BuildResult) => void;
  readonly onError: (error: unknown) => void;
}

export interface WatchHandle {
  close(): void;
}

export function watchCommand(options: WatchOptions): WatchHandle {
  const inputDir = resolveFromProject(options.projectDir, options.config.inputDir);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const scheduleBuild = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = undefined;
      void buildCommand({ projectDir: options.projectDir, config: options.config })
        .then(options.onBuild)
        .catch(options.onError);
    }, DEBOUNCE_MS);
  };

  const watcher: FSWatcher = fsWatch(inputDir, { recursive: true }, (_eventType, filename) => {
    if (typeof filename === 'string' && filename.endsWith('.vlm')) {
      scheduleBuild();
    }
  });
  watcher.on('error', options.onError);

  return {
    close(): void {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
      watcher.close();
    },
  };
}
