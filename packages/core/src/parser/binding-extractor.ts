import type { TextSegment } from '../ast/text-segment.js';
import type { BindingExpression } from '../types/binding-expression.js';

export interface ExtractedStringValue {
  readonly segments: readonly TextSegment[];
  readonly bindings: readonly BindingExpression[];
  readonly hasInterpolation: boolean;
}

export function extractStringValue(raw: string): ExtractedStringValue {
  const segments: TextSegment[] = [];
  const bindings: BindingExpression[] = [];
  let literal = '';
  let index = 0;

  while (index < raw.length) {
    const char = raw[index] as string;
    if (char === '\\' && raw[index + 1] === '$') {
      literal += '$';
      index += 2;
      continue;
    }
    if (char === '$' && raw[index + 1] === '{') {
      const closingIndex = findClosingBrace(raw, index + 2);
      if (closingIndex === -1) {
        literal += raw.slice(index);
        break;
      }
      if (literal.length > 0) {
        segments.push({ kind: 'Literal', value: literal });
        literal = '';
      }
      const expression = raw.slice(index + 2, closingIndex).trim();
      segments.push({ kind: 'Binding', expression });
      bindings.push(expression);
      index = closingIndex + 1;
      continue;
    }
    literal += char;
    index += 1;
  }

  if (literal.length > 0) {
    segments.push({ kind: 'Literal', value: literal });
  }

  return { segments, bindings, hasInterpolation: bindings.length > 0 };
}

function findClosingBrace(raw: string, startIndex: number): number {
  let depth = 1;
  for (let index = startIndex; index < raw.length; index += 1) {
    const char = raw[index] as string;
    if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }
  return -1;
}
