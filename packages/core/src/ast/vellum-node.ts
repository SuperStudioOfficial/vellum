import type { ConditionalNode } from './conditional-node.js';
import type { ContainerNode } from './container-node.js';
import type { LeafNode } from './leaf-node.js';

export type VellumNode = ContainerNode | LeafNode | ConditionalNode;
