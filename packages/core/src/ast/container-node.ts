import type { Alignment } from '../types/alignment.js';
import type { BaseNode } from './base-node.js';
import type { VellumNode } from './vellum-node.js';

export type ContainerKind = 'Panel' | 'Row' | 'Column';

export interface ContainerNode extends BaseNode {
  readonly kind: ContainerKind;
  readonly gap: number;
  readonly align: Alignment;
  readonly justify: Alignment;
  readonly children: readonly VellumNode[];
}
