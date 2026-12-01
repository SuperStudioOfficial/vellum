import type { PropertyValue } from '../ast/value.js';
import type { SourcePosition } from '../lexer/token.js';
import { ParserError } from './parser-error.js';

export type ResolvedProperties = Readonly<Record<string, PropertyValue>>;

export function resolveStyleProperties(
  styleNames: readonly string[],
  styles: ReadonlyMap<string, ResolvedProperties>,
  position: SourcePosition,
): ResolvedProperties {
  const resolved: Record<string, PropertyValue> = {};
  for (const name of styleNames) {
    const properties = styles.get(name);
    if (properties === undefined) {
      throw new ParserError('UnknownStyle', `Unknown style "${name}"`, position);
    }
    Object.assign(resolved, properties);
  }
  return resolved;
}
