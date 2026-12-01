import type { BindingTextSegment, LiteralTextSegment, TextSegment } from '@vellum-ui/core';
import { createBindingName, createBindingReference } from './binding-name.js';
import type { JsonUiBinding } from './types.js';

export interface JsonUiTextValue {
  readonly value: string;
  readonly bindings: readonly JsonUiBinding[];
}

export function mapTextSegments(
  segments: readonly TextSegment[],
  controlName: string,
  suffix: string,
): JsonUiTextValue {
  const literal = segments
    .filter((segment): segment is LiteralTextSegment => segment.kind === 'Literal')
    .map((segment) => segment.value)
    .join('');
  const expressions = segments.filter((segment): segment is BindingTextSegment => segment.kind === 'Binding');

  if (expressions.length === 0) {
    return { value: literal, bindings: [] };
  }

  const bindingName = createBindingName(controlName, suffix);
  return {
    value: createBindingReference(bindingName),
    bindings: [{ binding_name: createBindingReference(bindingName) }],
  };
}
