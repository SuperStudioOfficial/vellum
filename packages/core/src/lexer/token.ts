import type { TokenKind } from './token-kind.js';

export interface SourcePosition {
  readonly line: number;
  readonly column: number;
  readonly offset: number;
}

export interface Token {
  readonly kind: TokenKind;
  readonly value: string;
  readonly start: SourcePosition;
  readonly end: SourcePosition;
}
