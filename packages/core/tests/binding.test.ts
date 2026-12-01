import { describe, expect, it } from 'vitest';
import type { TextNode } from '../src/index';
import { compileVlmToAst, extractStringValue } from '../src/index';

describe('Binding extraction', () => {
  it('extracts interpolation into ordered literal and binding segments', () => {
    const extracted = extractStringValue('HP: ${player.hp}/${player.maxHp}');

    expect(extracted.bindings).toEqual(['player.hp', 'player.maxHp']);
    expect(extracted.segments).toEqual([
      { kind: 'Literal', value: 'HP: ' },
      { kind: 'Binding', expression: 'player.hp' },
      { kind: 'Literal', value: '/' },
      { kind: 'Binding', expression: 'player.maxHp' },
    ]);
  });

  it('keeps escaped interpolation literal', () => {
    const extracted = extractStringValue('Biaya \\${gold}');

    expect(extracted.bindings).toEqual([]);
    expect(extracted.segments).toEqual([{ kind: 'Literal', value: 'Biaya ${gold}' }]);
  });

  it('maps interpolated text into AST segments', () => {
    const document = compileVlmToAst('Text("HP: ${player.hp}")');
    const text = document.root as TextNode;

    expect(text.content).toEqual([
      { kind: 'Literal', value: 'HP: ' },
      { kind: 'Binding', expression: 'player.hp' },
    ]);
  });

  it('collects bindings from text, image, button and condition nodes', () => {
    const document = compileVlmToAst(`
      Panel {
        Text("HP: \${player.hp}", color: "#FF5555")
        Image("icon-\${item.id}")
        Button("Beli \${item.name}", onClick: buyItem)
        if (player.hp > 0) {
          Text("Ok")
        }
      }
    `);

    expect(document.stateBindings.map((binding) => binding.expression)).toEqual([
      'player.hp',
      'item.id',
      'item.name',
      'player.hp > 0',
    ]);
    expect(document.stateBindings[0]?.name).toBe('player');
    expect(document.stateBindings[0]?.nodeIds).toHaveLength(1);
  });

  it('deduplicates repeated expressions across nodes', () => {
    const document = compileVlmToAst(`
      Panel {
        Text("\${player.hp}")
        Text("\${player.hp}")
      }
    `);
    const binding = document.stateBindings.find((entry) => entry.expression === 'player.hp');

    expect(document.stateBindings).toHaveLength(1);
    expect(binding?.nodeIds).toHaveLength(2);
  });
});
