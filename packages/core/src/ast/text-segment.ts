import type { BindingExpression } from '../types/binding-expression.js';

export interface LiteralTextSegment {
  readonly kind: 'Literal';
  readonly value: string;
}

export interface BindingTextSegment {
  readonly kind: 'Binding';
  readonly expression: BindingExpression;
}

export type TextSegment = LiteralTextSegment | BindingTextSegment;
