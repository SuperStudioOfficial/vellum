import type { DocumentMetadata, StyleDeclaration } from '../ast/index.js';
import type { PropertyValue } from '../ast/value.js';
import type { SourcePosition, Token } from '../lexer/token.js';
import type { TokenKind } from '../lexer/token-kind.js';
import type { BindingExpression } from '../types/binding-expression.js';
import { extractStringValue } from './binding-extractor.js';
import type { ParsedArgument, ParsedConditional, ParsedNode, ParsedProgram } from './descriptor.js';
import { ParserError } from './parser-error.js';
import { parseStringValue } from './string-value.js';

export class Parser {
  private readonly tokens: readonly Token[];
  private readonly source: string;
  private index = 0;

  constructor(tokens: readonly Token[], source: string) {
    this.tokens = tokens;
    this.source = source;
  }

  parseProgram(): ParsedProgram {
    const styles: StyleDeclaration[] = [];
    while (this.check('StyleKeyword')) {
      styles.push(this.parseStyleDeclaration());
    }

    let metadata: DocumentMetadata = { name: 'VellumDocument', version: '0.1.0' };
    if (this.check('DocumentKeyword')) {
      metadata = this.parseDocumentDeclaration();
    }

    if (this.check('EndOfFile')) {
      throw new ParserError('InvalidDocument', 'Expected a root component', this.current().start);
    }

    const root = this.parseNode();
    if (!this.check('EndOfFile')) {
      throw new ParserError('UnexpectedToken', `Unexpected token "${this.current().value}"`, this.current().start);
    }

    return { styles, metadata, root };
  }

  private parseStyleDeclaration(): StyleDeclaration {
    this.expect('StyleKeyword');
    const nameToken = this.expect('Identifier');
    const properties: Record<string, PropertyValue> = {};
    this.expect('LeftBrace');
    while (!this.check('RightBrace')) {
      if (this.check('EndOfFile')) {
        throw new ParserError('ExpectedToken', 'Expected "}"', this.current().start);
      }
      const propertyToken = this.expect('Identifier');
      this.expect('Colon');
      properties[propertyToken.value] = this.parseValue();
      this.match('Comma');
    }
    this.expect('RightBrace');
    return { name: nameToken.value, properties };
  }

  private parseDocumentDeclaration(): DocumentMetadata {
    this.expect('DocumentKeyword');
    const nameToken = this.expect('String');
    const result: { name: string; version: string; description?: string; author?: string } = {
      name: parseStringValue(nameToken.value) as string,
      version: '0.1.0',
    };

    while (this.check('Identifier')) {
      const key = this.current().value;
      if (key !== 'version' && key !== 'description' && key !== 'author') {
        break;
      }
      this.advance();
      const valueToken = this.expect('String');
      const value = parseStringValue(valueToken.value) as string;
      if (key === 'version') {
        result.version = value;
      } else if (key === 'description') {
        result.description = value;
      } else {
        result.author = value;
      }
    }

    return result;
  }

  private parseNode(): ParsedNode {
    if (this.check('IfKeyword')) {
      const position = this.current().start;
      this.advance();
      return this.parseConditional(position);
    }
    return this.parseComponent();
  }

  private parseConditional(position: SourcePosition): ParsedConditional {
    const condition = this.captureExpression();
    const conditionBindings = extractStringValue(condition).bindings;
    const consequent = this.parseBlock();
    let alternate: readonly ParsedNode[] = [];

    if (this.match('ElseKeyword')) {
      if (this.check('IfKeyword')) {
        const nestedPosition = this.current().start;
        this.advance();
        alternate = [this.parseConditional(nestedPosition)];
      } else {
        alternate = this.parseBlock();
      }
    }

    return {
      type: 'Conditional',
      condition,
      conditionBindings,
      consequent,
      alternate,
      position,
    };
  }

  private captureExpression(): BindingExpression {
    this.expect('LeftParen');
    const firstInner = this.current();
    let depth = 1;
    let closingToken: Token | undefined;

    while (!this.check('EndOfFile')) {
      const token = this.current();
      if (token.kind === 'LeftParen') {
        depth += 1;
      } else if (token.kind === 'RightParen') {
        depth -= 1;
        if (depth === 0) {
          closingToken = token;
          break;
        }
      }
      this.advance();
    }

    if (closingToken === undefined) {
      throw new ParserError('ExpectedToken', 'Expected ")"', this.current().start);
    }

    const expression = this.source.slice(firstInner.start.offset, closingToken.start.offset).trim();
    if (expression.length === 0) {
      throw new ParserError('InvalidValue', 'Expected a condition expression', firstInner.start);
    }

    this.advance();
    return expression;
  }

  private parseComponent(): ParsedNode {
    const kindToken = this.expect('Identifier');
    const args: ParsedArgument[] = [];

    if (this.match('LeftParen')) {
      let positionalCount = 0;
      while (!this.check('RightParen')) {
        if (this.check('EndOfFile')) {
          throw new ParserError('ExpectedToken', 'Expected ")"', this.current().start);
        }
        const argument = this.parseArgument();
        if (argument.name === undefined) {
          positionalCount += 1;
          if (positionalCount > 1 || args.some((entry) => entry.name !== undefined)) {
            throw new ParserError('InvalidValue', 'Only the first argument may be positional', argument.position);
          }
        }
        args.push(argument);
        this.match('Comma');
      }
      this.expect('RightParen');
    }

    const children = this.check('LeftBrace') ? this.parseBlock() : [];

    return {
      type: 'Component',
      kind: kindToken.value,
      arguments: args,
      children,
      position: kindToken.start,
    };
  }

  private parseArgument(): ParsedArgument {
    const position = this.current().start;
    let name: string | undefined;
    if (this.check('Identifier') && this.peek().kind === 'Colon') {
      name = this.advance().value;
      this.expect('Colon');
    }
    return { name, value: this.parseValue(), position };
  }

  private parseValue(): PropertyValue {
    const token = this.current();
    switch (token.kind) {
      case 'String':
        this.advance();
        return parseStringValue(token.value);
      case 'Number':
        this.advance();
        return Number(token.value);
      case 'Boolean':
        this.advance();
        return token.value === 'true';
      case 'Identifier':
        this.advance();
        return { kind: 'Identifier', name: token.value };
      case 'LeftBracket':
        return this.parseArray();
      default:
        throw new ParserError('InvalidValue', `Unexpected token "${token.value}" as a value`, token.start);
    }
  }

  private parseArray(): readonly PropertyValue[] {
    this.expect('LeftBracket');
    const values: PropertyValue[] = [];
    while (!this.check('RightBracket')) {
      if (this.check('EndOfFile')) {
        throw new ParserError('ExpectedToken', 'Expected "]"', this.current().start);
      }
      values.push(this.parseValue());
      if (!this.match('Comma') && !this.check('RightBracket')) {
        throw new ParserError('ExpectedToken', 'Expected "," or "]"', this.current().start);
      }
    }
    this.expect('RightBracket');
    return values;
  }

  private parseBlock(): readonly ParsedNode[] {
    this.expect('LeftBrace');
    const nodes: ParsedNode[] = [];
    while (!this.check('RightBrace')) {
      if (this.check('EndOfFile')) {
        throw new ParserError('ExpectedToken', 'Expected "}"', this.current().start);
      }
      nodes.push(this.parseNode());
    }
    this.expect('RightBrace');
    return nodes;
  }

  private current(): Token {
    return this.tokens[this.index] as Token;
  }

  private peek(): Token {
    return this.tokens[this.index + 1] as Token;
  }

  private check(kind: TokenKind): boolean {
    return this.current().kind === kind;
  }

  private match(kind: TokenKind): boolean {
    if (!this.check(kind)) {
      return false;
    }
    this.advance();
    return true;
  }

  private expect(kind: TokenKind): Token {
    if (!this.check(kind)) {
      throw new ParserError(
        'UnexpectedToken',
        `Expected "${kind}" but found "${this.current().value}"`,
        this.current().start,
      );
    }
    return this.advance();
  }

  private advance(): Token {
    const token = this.current();
    if (token.kind !== 'EndOfFile') {
      this.index += 1;
    }
    return token;
  }
}
