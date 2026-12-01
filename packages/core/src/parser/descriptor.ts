import type { DocumentMetadata, StyleDeclaration } from '../ast/index.js';
import type { PropertyValue } from '../ast/value.js';
import type { SourcePosition } from '../lexer/token.js';
import type { BindingExpression } from '../types/binding-expression.js';

export interface ParsedArgument {
  readonly name: string | undefined;
  readonly value: PropertyValue;
  readonly position: SourcePosition;
}

export interface ParsedComponent {
  readonly type: 'Component';
  readonly kind: string;
  readonly arguments: readonly ParsedArgument[];
  readonly children: readonly ParsedNode[];
  readonly position: SourcePosition;
}

export interface ParsedConditional {
  readonly type: 'Conditional';
  readonly condition: BindingExpression;
  readonly conditionBindings: readonly BindingExpression[];
  readonly consequent: readonly ParsedNode[];
  readonly alternate: readonly ParsedNode[];
  readonly position: SourcePosition;
}

export type ParsedNode = ParsedComponent | ParsedConditional;

export interface ParsedProgram {
  readonly styles: readonly StyleDeclaration[];
  readonly metadata: DocumentMetadata;
  readonly root: ParsedNode;
}
