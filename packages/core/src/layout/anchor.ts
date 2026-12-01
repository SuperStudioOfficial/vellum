import type { Anchor } from '../types/anchor.js';

export type HorizontalAnchor = 'left' | 'center' | 'right';
export type VerticalAnchor = 'top' | 'center' | 'bottom';

export interface NormalizedAnchor {
  readonly x: number;
  readonly y: number;
  readonly horizontal: HorizontalAnchor;
  readonly vertical: VerticalAnchor;
}

const ANCHOR_TABLE: Readonly<Record<Anchor, NormalizedAnchor>> = {
  TopLeft: { x: 0, y: 0, horizontal: 'left', vertical: 'top' },
  TopCenter: { x: 0.5, y: 0, horizontal: 'center', vertical: 'top' },
  TopRight: { x: 1, y: 0, horizontal: 'right', vertical: 'top' },
  CenterLeft: { x: 0, y: 0.5, horizontal: 'left', vertical: 'center' },
  Center: { x: 0.5, y: 0.5, horizontal: 'center', vertical: 'center' },
  CenterRight: { x: 1, y: 0.5, horizontal: 'right', vertical: 'center' },
  BottomLeft: { x: 0, y: 1, horizontal: 'left', vertical: 'bottom' },
  BottomCenter: { x: 0.5, y: 1, horizontal: 'center', vertical: 'bottom' },
  BottomRight: { x: 1, y: 1, horizontal: 'right', vertical: 'bottom' },
};

export function resolveAnchor(anchor: Anchor): NormalizedAnchor {
  return ANCHOR_TABLE[anchor];
}
