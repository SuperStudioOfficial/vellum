import { describe, expect, it } from 'vitest';
import { compileVlmToAst } from '@vellum-ui/core';
import { compileToBedrock } from '../src/index';

const source = `
  document "Game HUD" version "1.0.0"
  Panel {
    Text("HP: \${player.hp}")
    Button("Buy \${item.name}", onClick: buyItem)
    Button("Sell", onClick: sellItem)
  }
`;

describe('ScriptBridgeGenerator', () => {
  const output = compileToBedrock(compileVlmToAst(source), 'vellum');
  const bridge = output.scriptBridge;

  it('imports the Minecraft Script API modules', () => {
    expect(bridge).toContain('from "@minecraft/server"');
    expect(bridge).toContain('from "@minecraft/server-ui"');
    expect(bridge).toContain('ActionFormData');
    expect(bridge).toContain('system.afterEvents.scriptEventReceive.subscribe');
  });

  it('embeds detected state bindings and their expressions', () => {
    expect(bridge).toContain('"expression": "player.hp"');
    expect(bridge).toContain('"expression": "item.name"');
    expect(bridge).toContain('export function evaluateBinding');
    expect(bridge).toContain('export function resolveBindingValues');
  });

  it('registers click handlers discovered from Button nodes', () => {
    expect(bridge).toContain('"buyItem"');
    expect(bridge).toContain('"sellItem"');
    expect(bridge).toContain('export function registerVellumClickHandlers');
    expect(bridge).toContain('export const vellumClickHandlers');
    expect(bridge).toContain('export function showVellumScreen');
  });

  it('uses the document metadata and namespace in the generated screen', () => {
    expect(bridge).toContain('export const vellumNamespace = "vellum"');
    expect(bridge).toContain('export const vellumTitle = "Game HUD"');
    expect(bridge).toContain('export const vellumEventId = "vellum:click"');
  });

  it('emits TypeScript without comment syntax', () => {
    expect(bridge).not.toContain('//');
    expect(bridge).not.toContain('/*');
  });
});
