import type { Alignment } from '../types/alignment.js';
import type { Anchor } from '../types/anchor.js';
import type { BoxSpacing } from '../types/box-spacing.js';
import { resolveAlignment } from './alignment.js';
import type { NormalizedAlignment } from './alignment.js';
import { resolveAnchor } from './anchor.js';
import type { NormalizedAnchor } from './anchor.js';
import { normalizeBoxSpacing } from './spacing.js';
import type { NormalizedBoxSpacing } from './spacing.js';

export interface LayoutPropertiesInput {
  readonly anchor: Anchor;
  readonly margin: BoxSpacing;
  readonly padding: BoxSpacing;
  readonly visible: boolean;
  readonly gap?: number;
  readonly align?: Alignment;
  readonly justify?: Alignment;
}

export interface NormalizedLayoutProperties {
  readonly anchor: NormalizedAnchor;
  readonly margin: NormalizedBoxSpacing;
  readonly padding: NormalizedBoxSpacing;
  readonly visible: boolean;
  readonly gap: number;
  readonly align: NormalizedAlignment;
  readonly justify: NormalizedAlignment;
}

export function normalizeLayoutProperties(input: LayoutPropertiesInput): NormalizedLayoutProperties {
  return {
    anchor: resolveAnchor(input.anchor),
    margin: normalizeBoxSpacing(input.margin),
    padding: normalizeBoxSpacing(input.padding),
    visible: input.visible,
    gap: input.gap ?? 0,
    align: resolveAlignment(input.align ?? 'Start'),
    justify: resolveAlignment(input.justify ?? 'Start'),
  };
}
