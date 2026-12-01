import { describe, expect, it } from 'vitest';
import { compileVlmToAst } from '@vellum-ui/core';
import { compileToBedrock } from '../src/index';
import type { JsonUiControl, JsonUiControlEntry, JsonUiDocument } from '../src/index';

function compile(source: string) {
  return compileToBedrock(compileVlmToAst(source), 'vellum');
}

function entriesOf(document: JsonUiDocument): readonly JsonUiControlEntry[] {
  return Object.entries(document).map(([name, control]) => ({ name, control }));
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

    expect(Object.keys(output.ui)).toEqual(['vellum_root']);
    const root = output.ui['vellum_root'];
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

    const column = findControl(entriesOf(output.ui), 'stack_panel');
    expect(column.orientation).toBe('vertical');

    const row = findControl(column.controls ?? [], 'stack_panel');
    expect(row.orientation).toBe('horizontal');
  });

  it('maps Text to a label with a dynamic binding', () => {
    const output = compile('Text("HP: ${player.hp}", color: "#FF5555")');
    const label = findControl(entriesOf(output.ui), 'label');

    expect(label.text).toMatch(/^#vellum_/);
    expect(label.bindings).toEqual([{ binding_name: label.text }]);
  });

  it('maps plain Text to a static label without bindings', () => {
    const output = compile('Text("Statik")');
    const label = findControl(entriesOf(output.ui), 'label');

    expect(label.text).toBe('Statik');
    expect(label.bindings).toBeUndefined();
  });

  it('maps Image to an image control', () => {
    const output = compile('Image("textures/icon")');
    const image = findControl(entriesOf(output.ui), 'image');

    expect(image.texture).toBe('textures/icon');
  });

  it('maps Button to an interactive control with default, hover and pressed states', () => {
    const output = compile('Button("Buy", onClick: buyItem)');
    const button = findControl(entriesOf(output.ui), 'button');

    expect(button.default).toEqual({ state: 'default' });
    expect(button.hover).toEqual({ state: 'hover' });
    expect(button.pressed).toEqual({ state: 'pressed' });
    expect(button.controls?.[0]?.control.type).toBe('label');
    expect(button.controls?.[0]?.control.text).toBe('Buy');
  });

  it('emits visible bindings for conditional branches', () => {
    const output = compile(`
      if (player.hp > 0) {
        Text("Alive")
      } else {
        Text("Dead")
      }
    `);

    expect(Object.keys(output.ui)).toEqual(['vellum_root', 'vellum_root_2']);
    expect(output.ui['vellum_root']?.visible).toMatch(/^#vellum_root_visible$/);
    expect(output.ui['vellum_root_2']?.visible).toMatch(/^#vellum_root_2_visible$/);
  });

  it('serializes a vanilla top-level control map with named nested controls', () => {
    const output = compile('Panel { Text("x") }');
    const parsed = JSON.parse(output.uiJson) as Record<
      string,
      {
        type?: string;
        controls?: readonly Record<string, { type?: string }>[];
      }
    >;

    expect(Object.prototype.hasOwnProperty.call(parsed, 'namespace')).toBe(false);
    expect(parsed['vellum_root']?.type).toBe('panel');
    expect(parsed['vellum_root']?.controls?.[0]).toHaveProperty('vellum_text_1');
    expect(Object.values(parsed['vellum_root']?.controls?.[0] ?? {})[0]?.type).toBe('label');
  });
});
