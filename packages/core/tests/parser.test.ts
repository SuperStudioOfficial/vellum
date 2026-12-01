import { describe, expect, it } from 'vitest';
import type { ButtonNode, ConditionalNode, ContainerNode, ImageNode, TextNode } from '../src/index';
import { compileVlmToAst } from '../src/index';

describe('Parser', () => {
  it('parses nested containers with positional and named arguments', () => {
    const document = compileVlmToAst(`
      Panel(anchor: TopLeft, padding: 8) {
        Row(gap: 4, align: Center, justify: End) {
          Text("Score", fontSize: 18)
          Image("icon.png", size: [64, 32], alt: "icon")
          Button("Buy", onClick: buyItem)
        }
      }
    `);

    const root = document.root as ContainerNode;
    expect(root.kind).toBe('Panel');
    expect(root.anchor).toBe('TopLeft');
    expect(root.padding).toBe(8);
    expect(root.children).toHaveLength(1);

    const row = root.children[0] as ContainerNode;
    expect(row.kind).toBe('Row');
    expect(row.gap).toBe(4);
    expect(row.align).toBe('Center');
    expect(row.justify).toBe('End');
    expect(row.children.map((child) => child.kind)).toEqual(['Text', 'Image', 'Button']);

    const text = row.children[0] as TextNode;
    expect(text.content).toEqual([{ kind: 'Literal', value: 'Score' }]);
    expect(text.fontSize).toBe(18);

    const image = row.children[1] as ImageNode;
    expect(image.size).toEqual([64, 32]);
    expect(image.alt).toBe('icon');

    const button = row.children[2] as ButtonNode;
    expect(button.onClick).toEqual({ kind: 'EmitEvent', name: 'buyItem' });
  });

  it('parses a document header with metadata', () => {
    const document = compileVlmToAst(`
      document "Game HUD" version "1.2.0" description "HUD" author "Vellum"
      Panel {}
    `);

    expect(document.metadata).toEqual({
      name: 'Game HUD',
      version: '1.2.0',
      description: 'HUD',
      author: 'Vellum',
    });
  });

  it('resolves reusable style blocks through use', () => {
    const document = compileVlmToAst(`
      style Card {
        padding: 8,
        anchor: Center
      }
      Panel(use: Card, gap: 2) {
        Text("x", use: Card)
      }
    `);

    expect(document.styles).toHaveLength(1);
    expect(document.styles[0]?.name).toBe('Card');

    const root = document.root as ContainerNode;
    expect(root.styleNames).toEqual(['Card']);
    expect(root.padding).toBe(8);
    expect(root.anchor).toBe('Center');
    expect(root.gap).toBe(2);

    const text = root.children[0] as TextNode;
    expect(text.styleNames).toEqual(['Card']);
    expect(text.padding).toBe(8);
  });

  it('lets explicit arguments override resolved style values', () => {
    const document = compileVlmToAst(`
      style Card { padding: 8, anchor: Center }
      Panel(use: Card, padding: 2) {}
    `);
    const root = document.root as ContainerNode;

    expect(root.padding).toBe(2);
    expect(root.anchor).toBe('Center');
  });

  it('parses conditional rendering with else and else-if chains', () => {
    const document = compileVlmToAst(`
      if (player.hp > 0) {
        Text("Alive")
      } else if (player.gold >= 10) {
        Button("Buy", onClick: buyItem)
      } else {
        Text("Empty")
      }
    `);

    const root = document.root as ConditionalNode;
    expect(root.kind).toBe('Conditional');
    expect(root.condition).toBe('player.hp > 0');
    expect(root.consequent.map((node) => node.kind)).toEqual(['Text']);

    const nested = root.alternate[0] as ConditionalNode;
    expect(nested.condition).toBe('player.gold >= 10');
    expect(nested.consequent.map((node) => node.kind)).toEqual(['Button']);
    expect(nested.alternate.map((node) => node.kind)).toEqual(['Text']);
  });

  it('parses array and boolean values for box spacing and visibility', () => {
    const document = compileVlmToAst('Panel(margin: [1, 2, 3, 4], visible: false) {}');
    const root = document.root as ContainerNode;

    expect(root.margin).toEqual([1, 2, 3, 4]);
    expect(root.visible).toBe(false);
  });
});
