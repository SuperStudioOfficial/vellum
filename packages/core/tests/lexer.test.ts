import { describe, expect, it } from 'vitest';
import { Lexer, LexerError, tokenize } from '../src/lexer/index';

describe('Lexer', () => {
  it('tokenizes component declarations with positional and named arguments', () => {
    const tokens = tokenize('Text("HP", color: "#FF5555")');

    expect(tokens.map((token) => token.kind)).toEqual([
      'Identifier',
      'LeftParen',
      'String',
      'Comma',
      'Identifier',
      'Colon',
      'String',
      'RightParen',
      'EndOfFile',
    ]);
    expect(tokens[2]?.value).toBe('HP');
    expect(tokens[6]?.value).toBe('#FF5555');
  });

  it('tokenizes numbers, booleans, arrays and enum identifiers', () => {
    const tokens = tokenize('Image([10, 20], visible: true, anchor: TopLeft)');

    expect(tokens.filter((token) => token.kind === 'Number').map((token) => token.value)).toEqual(['10', '20']);
    expect(tokens.filter((token) => token.kind === 'Boolean').map((token) => token.value)).toEqual(['true']);
    expect(tokens.filter((token) => token.kind === 'Identifier').map((token) => token.value)).toEqual([
      'Image',
      'visible',
      'anchor',
      'TopLeft',
    ]);
  });

  it('keeps interpolation content inside one string token', () => {
    const tokens = tokenize('Text("HP: ${player.hp == "low"}")');
    const stringToken = tokens.find((token) => token.kind === 'String');

    expect(stringToken?.value).toBe('HP: ${player.hp == "low"}');
  });

  it('tracks line and column positions', () => {
    const tokens = tokenize('Panel {\n  Text("x")\n}');
    const textToken = tokens.find((token) => token.value === 'Text');

    expect(textToken?.start.line).toBe(2);
    expect(textToken?.start.column).toBe(3);
  });

  it('reports unexpected characters with their position', () => {
    expect.assertions(3);
    try {
      new Lexer('Panel(#)').tokenize();
    } catch (error) {
      expect(error).toBeInstanceOf(LexerError);
      expect((error as LexerError).code).toBe('UnexpectedCharacter');
      expect((error as LexerError).position).toMatchObject({ line: 1, column: 7 });
    }
  });

  it('reports unterminated strings', () => {
    expect(() => tokenize('Text("abc')).toThrowError(LexerError);
  });

  it('reports invalid escape sequences', () => {
    expect(() => tokenize('Text("\\q")')).toThrowError(LexerError);
  });
});
