import type { BindingExpression } from '../types/binding-expression.js';
import type { TextSegment } from './text-segment.js';

export interface IdentifierValue {
  readonly kind: 'Identifier';
  readonly name: string;
}

export interface InterpolatedStringValue {
  readonly kind: 'InterpolatedString';
  readonly segments: readonly TextSegment[];
  readonly expressions: readonly BindingExpression[];
}

export type PropertyValue =
  | string
  | number
  | boolean
  | readonly PropertyValue[]
  | IdentifierValue
  | InterpolatedStringValue;
