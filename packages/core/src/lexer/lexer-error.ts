import type { SourcePosition } from './token.js';

export type LexerErrorCode =
  | 'UnexpectedCharacter'
  | 'UnterminatedString'
  | 'InvalidEscapeSequence';

export class LexerError extends Error {
  readonly code: LexerErrorCode;
  readonly position: SourcePosition;

  constructor(code: LexerErrorCode, message: string, position: SourcePosition) {
    super(`${message} at line ${position.line}, column ${position.column}`);
    this.name = 'LexerError';
    this.code = code;
    this.position = position;
  }
}
