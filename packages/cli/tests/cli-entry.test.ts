import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runCli } from '../src/index.js';

describe('vellum CLI entry point', () => {
  let projectDir: string;

  beforeEach(async () => {
    projectDir = await mkdtemp(path.join(os.tmpdir(), 'vellum-cli-entry-'));
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    process.exitCode = 0;
    await rm(projectDir, { recursive: true, force: true });
  });

  it('runs init followed by build through the command dispatcher', async () => {
    await runCli(['init', '--dir', projectDir]);
    await runCli(['build', '--dir', projectDir]);

    const config = JSON.parse(
      await readFile(path.join(projectDir, 'vellum.config.json'), 'utf8'),
    ) as { namespace: string };
    const ui = await readFile(
      path.join(projectDir, 'build/resource_pack/ui/main_hud_ui.json'),
      'utf8',
    );
    const bridge = await readFile(
      path.join(projectDir, 'build/behavior_pack/scripts/vellum/main_hud.bridge.ts'),
      'utf8',
    );
    const ir = await readFile(
      path.join(projectDir, 'build/java/assets/vellum/main_hud.vlm.ir.json'),
      'utf8',
    );

    expect(config.namespace).toBe('vellum');
    expect(JSON.parse(ui)).toHaveProperty('vellum_root');
    expect(bridge).toContain('@minecraft/server-ui');
    expect(JSON.parse(ir)).toHaveProperty('format', 'vellum.ir');
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Built 1 screen(s)'));
  });

  it('reports unknown commands with a non-zero exit code', async () => {
    await runCli(['unknown']);

    expect(console.error).toHaveBeenCalledWith('Unknown command "unknown"');
    expect(process.exitCode).toBe(1);
  });
});
