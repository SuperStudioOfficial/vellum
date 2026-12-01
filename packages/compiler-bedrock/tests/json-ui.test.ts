import { describe, expect, it } from 'vitest';
import { compileVlmToAst } from '@vellum/core';
import { compileToBedrock } from '../src/index';
import type { JsonUiControl, JsonUiControlEntry } from '../src/index';

function compile(source: string) {
  return compileToBedrock(compileVlmToAst(source), 'vellum');
}

function findControl(entries: readonly JsonUiControlEntry[], type: string): JsonUiControl {
  for (const entry of entries) {
    if (entry.control.type === type) {
      return entry.control;
    }
    const nested = entry.control.controls ?? [];
    const match = findControlOrUndefined(nested, type);
    if (match !== undefined) {
      return match;
    }
  }
  throw new Error(`Control ${type} not found`);
}

function findControlOrUndefined(
  entries: readonly JsonUiControlEntry[],
  type: string,
): JsonUiControl | undefined {
  for (const entry of entries) {
    if (entry.control.type === type) {
      return entry.control;
    }
    const match = findControlOrUndefined(entry.control.controls ?? [], type);
    if (match !== undefined) {
      return match;
    }
  }
  return undefined;
}

describe('JsonUiGenerator', () => {
  it('maps Panel to panel and applies normalized spacing and anchor', () => {
    const output = compile(`
      style Card { padding: [4, 8], anchor: TopLeft }
      Panel(use: Card, margin: 2) {
        Text("Halo")
      }
    `);

    expect(output.ui.namespace).toBe('vellum');
    expect(output.ui.controls[0]?.name).toBe('vellum_root');
    const root = output.ui.controls[0]?.control;
    expect(root?.type).toBe('panel');
    expect(root?.anchor_from).toBe('top_left');
    expect(root?.anchor_to).toBe('top_left');
    expect(root?.offset).toEqual([2, 2]);
    expect(root?.padding).toEqual([4, 8, 4, 8]);
  });

  it('maps Row and Column to horizontal and vertical stack panels', () => {
    const output = compile(`
      Column {
        Row {
          Text("a")
        }
      }
    `);

    const column = findControl(output.ui.controls, 'stack_panel');
    expect(column.orientation).toBe('vertical');

    const row = findControl(column.controls ?? [], 'stack_panel');
    expect(row.orientation).toBe('horizontal');
  });

  it('maps Text to a label with a dynamic binding', () => {
    const output = compile('Text("HP: ${player.hp}", color: "#FF5555")');
    const label = findControl(output.ui.controls, 'label');

    expect(label.text).toMatch(/^#vellum_/);
    expect(label.bindings).toEqual([{ binding_name: label.text }]);
  });

  it('maps plain Text to a static label without bindings', () => {
    const output = compile('Text("Statik")');
    const label = findControl(output.ui.controls, 'label');

    expect(label.text).toBe('Statik');
    expect(label.bindings).toBeUndefined();
  });

  it('maps Image to an image control', () => {
    const output = compile('Image("textures/icon")');
    const image = findControl(output.ui.controls, 'image');

    expect(image.texture).toBe('textures/icon');
  });

  it('maps Button to an interactive control with default, hover and pressed states', () => {
    const output = compile('Button("Beli", onClick: buyItem)');
    const button = findControl(output.ui.controls, 'button');

    expect(button.default).toEqual({ state: 'default' });
    expect(button.hover).toEqual({ state: 'hover' });
    expect(button.pressed).toEqual({ state: 'pressed' });
    expect(button.controls?.[0]?.control.type).toBe('label');
    expect(button.controls?.[0]?.control.text).toBe('Beli');
  });

  it('emits visible bindings for conditional branches', () => {
    const output = compile(`
      if (player.hp > 0) {
        Text("Hidup")
      } else {
        Text("Mati")
      }
    `);

    expect(output.ui.controls).toHaveLength(2);
    expect(output.ui.controls[0]?.control.visible).toMatch(/^#vellum_root_visible$/);
    expect(output.ui.controls[1]?.control.visible).toMatch(/^#vellum_root_2_visible$/);
  });

  it('serializes controls as valid JSON UI objects', () => {
    const output = compile('Panel { Text("x") }');
    const parsed = JSON.parse(output.uiJson) as { namespace: string; controls: object[] };

    expect(parsed.namespace).toBe('vellum');
    expect(parsed.controls[0]).toHaveProperty('vellum_root');
  });
});
