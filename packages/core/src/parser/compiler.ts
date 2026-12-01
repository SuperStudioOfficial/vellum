import type { VellumDocument } from '../ast/index.js';
import { tokenize } from '../lexer/index.js';
import { buildDocument } from './ast-builder.js';
import type { BuildContext } from './ast-builder.js';
import { BindingCollector } from './binding-collector.js';
import type { ParsedProgram } from './descriptor.js';
import { NodeIdGenerator } from './id-generator.js';
import { Parser } from './parser.js';
import type { ResolvedProperties } from './style-resolver.js';

export function compileVlmToAst(source: string): VellumDocument {
  const tokens = tokenize(source);
  const program: ParsedProgram = new Parser(tokens, source).parseProgram();
  const styles = new Map<string, ResolvedProperties>();

  for (const declaration of program.styles) {
    styles.set(declaration.name, declaration.properties);
  }

  const context: BuildContext = {
    styles,
    ids: new NodeIdGenerator(),
    bindings: new BindingCollector(),
  };

  return buildDocument(program, context);
}
