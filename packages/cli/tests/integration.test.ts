import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildCommand, discoverVlmFiles, initCommand } from '../src/commands/index';
import { DEFAULT_CONFIG, readConfig, resolveConfigPath } from '../src/config/index';

describe('vellum CLI integration', () => {
  let projectDir: string;

  beforeEach(async () => {
    projectDir = await mkdtemp(path.join(os.tmpdir(), 'vellum-cli-'));
  });

  afterEach(async () => {
    await rm(projectDir, { recursive: true, force: true });
  });

  it('initializes a project with a default config and one valid example', async () => {
    const result = await initCommand({ projectDir });
    const config = await readConfig(projectDir);
    const example = await readFile(path.join(projectDir, 'ui', 'main_hud.vlm'), 'utf8');

    expect(result.message).toContain(projectDir);
    expect(config).toMatchObject({
      namespace: 'vellum',
      inputDir: 'ui',
      targets: ['bedrock', 'ir'],
    });
    expect(example).toContain('Panel(use: Card, gap: 4)');
    expect(await discoverVlmFiles(path.join(projectDir, 'ui'))).toHaveLength(1);
  });

  it('writes every build artifact from init through build', async () => {
    await initCommand({ projectDir });
    const config = await readConfig(projectDir);
    const result = await buildCommand({ projectDir, config });

    expect(result.sources).toHaveLength(1);
    expect(result.writtenFiles).toHaveLength(4);

    const uiJson = await readFile(
      path.join(projectDir, config.bedrockResourcePackDir, 'main_hud_ui.json'),
      'utf8',
    );
    const ui = JSON.parse(uiJson) as { namespace: string; controls: object[] };
    expect(ui.namespace).toBe('vellum');
    expect(ui.controls).toHaveLength(1);

    const definitionsJson = await readFile(
      path.join(projectDir, config.bedrockResourcePackDir, '_ui_defs.json'),
      'utf8',
    );
    expect(JSON.parse(definitionsJson)).toEqual({ vellum_main_hud: 'vellum/main_hud_ui' });

    const bridge = await readFile(
      path.join(projectDir, config.bedrockBehaviorPackDir, 'main_hud.bridge.ts'),
      'utf8',
    );
    expect(bridge).toContain('from "@minecraft/server"');
    expect(bridge).toContain('"buyItem"');
    expect(bridge).toContain('"sellItem"');

    const irJson = await readFile(
      path.join(projectDir, config.javaAssetsDir, 'main_hud.vlm.ir.json'),
      'utf8',
    );
    const ir = JSON.parse(irJson) as {
      format: string;
      version: number;
      root: { kind: string; padding: Record<string, number> };
    };
    expect(ir.format).toBe('vellum.ir');
    expect(ir.version).toBe(1);
    expect(ir.root.kind).toBe('Panel');
    expect(ir.root.padding).toEqual({ top: 4, right: 8, bottom: 4, left: 8 });
  });

  it('compiles nested source files and merges screen registrations', async () => {
    await initCommand({ projectDir });
    await writeFile(path.join(projectDir, 'ui', 'second.vlm'), 'Panel { Text("x") }', 'utf8');
    const config = await readConfig(projectDir);
    const result = await buildCommand({ projectDir, config });

    const definitionsJson = await readFile(
      path.join(projectDir, config.bedrockResourcePackDir, '_ui_defs.json'),
      'utf8',
    );

    expect(result.sources).toHaveLength(2);
    expect(Object.keys(JSON.parse(definitionsJson) as Record<string, string>)).toEqual([
      'vellum_main_hud',
      'vellum_second',
    ]);
  });

  it('honors the configured build targets', async () => {
    await initCommand({ projectDir });
    await writeFile(
      resolveConfigPath(projectDir),
      JSON.stringify({ ...DEFAULT_CONFIG, targets: ['ir'] }),
      'utf8',
    );
    const config = await readConfig(projectDir);
    const result = await buildCommand({ projectDir, config });

    expect(result.writtenFiles).toHaveLength(1);
    expect(result.writtenFiles[0]).toContain('main_hud.vlm.ir.json');
  });

  it('keeps existing configuration on repeated init', async () => {
    await initCommand({ projectDir });
    await writeFile(resolveConfigPath(projectDir), '{"namespace":"custom"}', 'utf8');
    await initCommand({ projectDir });
    const config = await readConfig(projectDir);

    expect(config.namespace).toBe('custom');
  });
});
