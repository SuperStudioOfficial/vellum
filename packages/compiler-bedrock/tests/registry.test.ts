import { describe, expect, it } from 'vitest';
import { compileVlmToAst } from '@vellum-ui/core';
import { compileToBedrock } from '../src/index';

describe('Bedrock build output', () => {
  const document = compileVlmToAst('document "Game HUD" version "1.0.0"\nPanel { Text("x") }');
  const output = compileToBedrock(document, 'vellum');

  it('registers the compiled screen in _ui_defs.json', () => {
    expect(output.uiDefinitions).toEqual({ vellum_Game_HUD: 'vellum/vellum_Game_HUD' });
    expect(JSON.parse(output.uiDefinitionsJson)).toEqual({ vellum_Game_HUD: 'vellum/vellum_Game_HUD' });
  });

  it('returns all generated resource pack and script files', () => {
    expect(output.files.map((file) => file.path)).toEqual([
      'ui/vellum_ui.json',
      'ui/_ui_defs.json',
      'scripts/vellum/bridge.ts',
    ]);
    expect(output.files[0]?.content).toBe(output.uiJson);
    expect(output.files[1]?.content).toBe(output.uiDefinitionsJson);
    expect(output.files[2]?.content).toBe(output.scriptBridge);
  });

  it('keeps the JSON UI definition parseable', () => {
    const parsed = JSON.parse(output.uiJson) as Record<string, unknown>;

    expect(Object.keys(parsed)).toEqual(['vellum_root']);
    expect(output.namespace).toBe('vellum');
  });
});
