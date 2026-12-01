import type { SourcePosition } from '../lexer/token.js';

export type ParserErrorCode =
  | 'UnexpectedToken'
  | 'ExpectedToken'
  | 'InvalidValue'
  | 'InvalidDocument'
  | 'UnknownStyle'
  | 'UnknownProperty';

export class ParserError extends Error {
  readonly code: ParserErrorCode;
  readonly position: SourcePosition;

  constructor(code: ParserErrorCode, message: string, position: SourcePosition) {
    super(`${message} at line ${position.line}, column ${position.column}`);
    this.name = 'ParserError';
    this.code = code;
    this.position = position;
  }
}
