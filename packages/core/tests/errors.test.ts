import { describe, expect, it } from 'vitest';
import { LexerError, ParserError, compileVlmToAst } from '../src/index';

describe('Error handling', () => {
  it('throws LexerError for invalid characters with their position', () => {
    expect.assertions(3);
    try {
      compileVlmToAst('Panel {\n  Text(@)\n}');
    } catch (error) {
      expect(error).toBeInstanceOf(LexerError);
      expect((error as LexerError).code).toBe('UnexpectedCharacter');
      expect((error as LexerError).position).toMatchObject({ line: 2, column: 8 });
    }
  });

  it('throws ParserError for unknown styles', () => {
    expect.assertions(2);
    try {
      compileVlmToAst('Panel(use: Missing) {}');
    } catch (error) {
      expect(error).toBeInstanceOf(ParserError);
      expect((error as ParserError).code).toBe('UnknownStyle');
    }
  });

  it('throws ParserError for unknown properties', () => {
    expect.assertions(2);
    try {
      compileVlmToAst('Text("x", bogus: 1)');
    } catch (error) {
      expect(error).toBeInstanceOf(ParserError);
      expect((error as ParserError).code).toBe('UnknownProperty');
    }
  });

  it('throws ParserError for unknown components', () => {
    expect(() => compileVlmToAst('Marquee("x")')).toThrowError(ParserError);
  });

  it('throws ParserError for a second positional argument', () => {
    expect(() => compileVlmToAst('Text("a", "b")')).toThrowError(ParserError);
  });

  it('throws ParserError for an unclosed block', () => {
    expect(() => compileVlmToAst('Panel { Text("x")')).toThrowError(ParserError);
  });

  it('throws ParserError when the document has no root component', () => {
    expect(() => compileVlmToAst('style Card { padding: 8 }')).toThrowError(ParserError);
  });

  it('throws ParserError for an unknown anchor enum value', () => {
    expect(() => compileVlmToAst('Panel(anchor: Somewhere) {}')).toThrowError(ParserError);
  });
});
