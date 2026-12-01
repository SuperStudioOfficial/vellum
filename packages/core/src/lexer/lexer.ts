import { isDigit, isIdentifierPart, isIdentifierStart, isWhitespace } from './character.js';
import { LexerError } from './lexer-error.js';
import type { SourcePosition, Token } from './token.js';
import type { TokenKind } from './token-kind.js';

const KEYWORDS = new Map<string, TokenKind>([
  ['if', 'IfKeyword'],
  ['else', 'ElseKeyword'],
  ['style', 'StyleKeyword'],
  ['document', 'DocumentKeyword'],
  ['true', 'Boolean'],
  ['false', 'Boolean'],
]);

const TWO_CHARACTER_OPERATORS = new Set(['>=', '<=', '==', '!=', '&&', '||']);
const SINGLE_CHARACTER_OPERATORS = new Set(['>', '<', '!', '+', '-', '*', '/', '%', '.', '?', '=', '&', '|']);

export class Lexer {
  private readonly source: string;
  private offset = 0;
  private line = 1;
  private column = 1;

  constructor(source: string) {
    this.source = source;
  }

  tokenize(): readonly Token[] {
    const tokens: Token[] = [];
    while (this.offset < this.source.length) {
      if (isWhitespace(this.currentChar())) {
        this.advance();
        continue;
      }
      tokens.push(this.scanToken());
    }
    const position = this.currentPosition();
    tokens.push({ kind: 'EndOfFile', value: '', start: position, end: position });
    return tokens;
  }

  private scanToken(): Token {
    const char = this.currentChar();
    switch (char) {
      case '(':
        return this.scanSingle('LeftParen');
      case ')':
        return this.scanSingle('RightParen');
      case '{':
        return this.scanSingle('LeftBrace');
      case '}':
        return this.scanSingle('RightBrace');
      case '[':
        return this.scanSingle('LeftBracket');
      case ']':
        return this.scanSingle('RightBracket');
      case ':':
        return this.scanSingle('Colon');
      case ',':
        return this.scanSingle('Comma');
      case '"':
        return this.scanString();
      default:
        break;
    }
    if (isDigit(char)) {
      return this.scanNumber();
    }
    if (isIdentifierStart(char)) {
      return this.scanIdentifier();
    }
    return this.scanOperator();
  }

  private scanSingle(kind: TokenKind): Token {
    const start = this.currentPosition();
    const value = this.currentChar();
    this.advance();
    return this.createToken(kind, value, start);
  }

  private scanNumber(): Token {
    const start = this.currentPosition();
    let value = '';
    while (this.offset < this.source.length && isDigit(this.currentChar())) {
      value += this.currentChar();
      this.advance();
    }
    if (this.currentChar() === '.' && isDigit(this.peekChar(1))) {
      value += this.currentChar();
      this.advance();
      while (this.offset < this.source.length && isDigit(this.currentChar())) {
        value += this.currentChar();
        this.advance();
      }
    }
    return this.createToken('Number', value, start);
  }

  private scanIdentifier(): Token {
    const start = this.currentPosition();
    let value = '';
    while (isIdentifierPart(this.currentChar())) {
      value += this.currentChar();
      this.advance();
    }
    return this.createToken(KEYWORDS.get(value) ?? 'Identifier', value, start);
  }

  private scanOperator(): Token {
    const start = this.currentPosition();
    const pair = this.source.slice(this.offset, this.offset + 2);
    if (TWO_CHARACTER_OPERATORS.has(pair)) {
      this.advance();
      this.advance();
      return this.createToken('Operator', pair, start);
    }
    const char = this.currentChar();
    if (!SINGLE_CHARACTER_OPERATORS.has(char)) {
      throw new LexerError('UnexpectedCharacter', `Unexpected character "${char}"`, start);
    }
    this.advance();
    return this.createToken('Operator', char, start);
  }

  private scanString(): Token {
    const start = this.currentPosition();
    this.advance();
    let value = '';
    let interpolationDepth = 0;
    while (this.offset < this.source.length) {
      const char = this.currentChar();
      if (char === '\\') {
        this.advance();
        const escapePosition = this.currentPosition();
        const escaped = this.currentChar();
        value += this.applyEscape(escaped, escapePosition);
        this.advance();
        continue;
      }
      if (char === '$' && this.peekChar(1) === '{') {
        interpolationDepth += 1;
        value += '${';
        this.advance();
        this.advance();
        continue;
      }
      if (char === '}' && interpolationDepth > 0) {
        interpolationDepth -= 1;
        value += char;
        this.advance();
        continue;
      }
      if (char === '"' && interpolationDepth === 0) {
        this.advance();
        return this.createToken('String', value, start);
      }
      value += char;
      this.advance();
    }
    throw new LexerError('UnterminatedString', 'Unterminated string literal', start);
  }

  private applyEscape(char: string, position: SourcePosition): string {
    switch (char) {
      case 'n':
        return '\n';
      case 't':
        return '\t';
      case 'r':
        return '\r';
      case '"':
        return '"';
      case '\\':
        return '\\';
      case '$':
        return '\\$';
      default:
        throw new LexerError('InvalidEscapeSequence', `Invalid escape sequence "\\${char}"`, position);
    }
  }

  private currentChar(): string {
    return this.source[this.offset] ?? '';
  }

  private peekChar(offset: number): string {
    return this.source[this.offset + offset] ?? '';
  }

  private advance(): void {
    if (this.currentChar() === '\n') {
      this.line += 1;
      this.column = 1;
    } else {
      this.column += 1;
    }
    this.offset += 1;
  }

  private currentPosition(): SourcePosition {
    return { line: this.line, column: this.column, offset: this.offset };
  }

  private createToken(kind: TokenKind, value: string, start: SourcePosition): Token {
    return { kind, value, start, end: this.currentPosition() };
  }
}
