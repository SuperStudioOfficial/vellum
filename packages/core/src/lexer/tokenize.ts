import { Lexer } from './lexer.js';
import type { Token } from './token.js';

export function tokenize(source: string): readonly Token[] {
  return new Lexer(source).tokenize();
}
