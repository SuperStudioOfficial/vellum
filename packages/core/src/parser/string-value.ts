import type { LiteralTextSegment } from '../ast/text-segment.js';
import type { InterpolatedStringValue, PropertyValue } from '../ast/value.js';
import { extractStringValue } from './binding-extractor.js';

export function parseStringValue(raw: string): PropertyValue {
  const extracted = extractStringValue(raw);
  if (!extracted.hasInterpolation) {
    return extracted.segments
      .filter((segment): segment is LiteralTextSegment => segment.kind === 'Literal')
      .map((segment) => segment.value)
      .join('');
  }
  const interpolated: InterpolatedStringValue = {
    kind: 'InterpolatedString',
    segments: extracted.segments,
    expressions: extracted.bindings,
  };
  return interpolated;
}
