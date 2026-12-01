import type { Anchor } from '../types/anchor.js';
import type { BoxSpacing } from '../types/box-spacing.js';

export type NodeId = string;

export interface BaseNode {
  readonly id: NodeId;
  readonly anchor: Anchor;
  readonly margin: BoxSpacing;
  readonly padding: BoxSpacing;
  readonly visible: boolean;
  readonly styleNames: readonly string[];
}
