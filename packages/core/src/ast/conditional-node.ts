import type { BindingExpression } from '../types/binding-expression.js';
import type { BaseNode } from './base-node.js';
import type { VellumNode } from './vellum-node.js';

export interface ConditionalNode extends BaseNode {
  readonly kind: 'Conditional';
  readonly condition: BindingExpression;
  readonly consequent: readonly VellumNode[];
  readonly alternate: readonly VellumNode[];
}
