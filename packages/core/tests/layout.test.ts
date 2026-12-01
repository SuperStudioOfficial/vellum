import { describe, expect, it } from 'vitest';
import {
  compileVlmToAst,
  negateCondition,
  normalizeBoxSpacing,
  resolveAlignment,
  resolveAnchor,
  resolveConditionalHierarchy,
} from '../src/index';

describe('Layout normalization', () => {
  it('expands BoxSpacing shorthand into top, right, bottom, left', () => {
    expect(normalizeBoxSpacing(4)).toEqual([4, 4, 4, 4]);
    expect(normalizeBoxSpacing([4, 8])).toEqual([4, 8, 4, 8]);
    expect(normalizeBoxSpacing([1, 2, 3, 4])).toEqual([1, 2, 3, 4]);
  });

  it('maps anchors to normalized coordinates', () => {
    expect(resolveAnchor('TopLeft')).toEqual({ x: 0, y: 0, horizontal: 'left', vertical: 'top' });
    expect(resolveAnchor('Center')).toEqual({ x: 0.5, y: 0.5, horizontal: 'center', vertical: 'center' });
    expect(resolveAnchor('BottomRight')).toEqual({ x: 1, y: 1, horizontal: 'right', vertical: 'bottom' });
  });

  it('maps alignments to offsets and stretch flags', () => {
    expect(resolveAlignment('Start')).toEqual({ offset: 0, stretch: false });
    expect(resolveAlignment('Center')).toEqual({ offset: 0.5, stretch: false });
    expect(resolveAlignment('End')).toEqual({ offset: 1, stretch: false });
    expect(resolveAlignment('Stretch')).toEqual({ offset: 0, stretch: true });
  });

  it('flattens conditional hierarchies with inherited and negated conditions', () => {
    const document = compileVlmToAst(`
      if (player.hp > 0) {
        Text("Alive")
      } else {
        Text("Dead")
      }
    `);
    const variants = resolveConditionalHierarchy(document.root);

    expect(variants).toHaveLength(2);
    expect(variants[0]?.conditions).toEqual(['player.hp > 0']);
    expect(variants[1]?.conditions).toEqual([negateCondition('player.hp > 0')]);
    expect(variants[0]?.node.kind).toBe('Text');
  });

  it('nests conditions from outer and inner branches in order', () => {
    const document = compileVlmToAst(`
      if (a) {
        if (b) {
          Text("x")
        } else {
          Text("y")
        }
      } else {
        Text("z")
      }
    `);
    const variants = resolveConditionalHierarchy(document.root);

    expect(variants.map((variant) => variant.conditions)).toEqual([
      ['a', 'b'],
      ['a', '!(b)'],
      ['!(a)'],
    ]);
  });
});
