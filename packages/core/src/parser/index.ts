export { Parser } from './parser.js';
export { compileVlmToAst } from './compiler.js';
export { ParserError } from './parser-error.js';
export type { ParserErrorCode } from './parser-error.js';
export type {
  ParsedArgument,
  ParsedComponent,
  ParsedConditional,
  ParsedNode,
  ParsedProgram,
} from './descriptor.js';
export { extractStringValue } from './binding-extractor.js';
export type { ExtractedStringValue } from './binding-extractor.js';
export { parseStringValue } from './string-value.js';
export { resolveStyleProperties } from './style-resolver.js';
export type { ResolvedProperties } from './style-resolver.js';
export { BindingCollector } from './binding-collector.js';
export { NodeIdGenerator } from './id-generator.js';
export { buildDocument, buildNode } from './ast-builder.js';
export type { BuildContext } from './ast-builder.js';
