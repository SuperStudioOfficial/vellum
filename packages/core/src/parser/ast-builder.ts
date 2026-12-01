import type { BaseNode, NodeId } from '../ast/base-node.js';
import type { ConditionalNode } from '../ast/conditional-node.js';
import type { ContainerNode } from '../ast/container-node.js';
import type { ButtonNode, ClickAction, ImageNode, TextNode } from '../ast/leaf-node.js';
import type { TextSegment } from '../ast/text-segment.js';
import type { IdentifierValue, InterpolatedStringValue, PropertyValue } from '../ast/value.js';
import type { VellumDocument } from '../ast/vellum-document.js';
import type { VellumNode } from '../ast/vellum-node.js';
import type { SourcePosition } from '../lexer/token.js';
import type { Alignment } from '../types/alignment.js';
import type { Anchor } from '../types/anchor.js';
import type { BoxSpacing } from '../types/box-spacing.js';
import type { ColorHex } from '../types/color-hex.js';
import type { Vector2 } from '../types/vector2.js';
import { BindingCollector } from './binding-collector.js';
import type { ParsedComponent, ParsedConditional, ParsedNode, ParsedProgram } from './descriptor.js';
import type { NodeIdGenerator } from './id-generator.js';
import { ParserError } from './parser-error.js';
import type { ResolvedProperties } from './style-resolver.js';
import { resolveStyleProperties } from './style-resolver.js';

const ANCHOR_VALUES: readonly Anchor[] = [
  'TopLeft',
  'TopCenter',
  'TopRight',
  'CenterLeft',
  'Center',
  'CenterRight',
  'BottomLeft',
  'BottomCenter',
  'BottomRight',
];

const ALIGNMENT_VALUES: readonly Alignment[] = ['Start', 'Center', 'End', 'Stretch'];

const BASE_PROPERTY_NAMES = new Set(['anchor', 'margin', 'padding', 'visible']);
const CONTAINER_PROPERTY_NAMES = new Set([...BASE_PROPERTY_NAMES, 'gap', 'align', 'justify']);
const TEXT_PROPERTY_NAMES = new Set([...BASE_PROPERTY_NAMES, 'fontSize', 'color', 'fontWeight', 'maxLines']);
const IMAGE_PROPERTY_NAMES = new Set([...BASE_PROPERTY_NAMES, 'size', 'alt']);
const BUTTON_PROPERTY_NAMES = new Set([...BASE_PROPERTY_NAMES, 'backgroundColor', 'textColor', 'onClick']);

export interface BuildContext {
  readonly styles: ReadonlyMap<string, ResolvedProperties>;
  readonly ids: NodeIdGenerator;
  readonly bindings: BindingCollector;
}

export function buildDocument(program: ParsedProgram, context: BuildContext): VellumDocument {
  const root = buildNode(program.root, context);
  return {
    schemaVersion: 1,
    root,
    metadata: program.metadata,
    stateBindings: context.bindings.toRecords(),
    styles: program.styles,
  };
}

export function buildNode(node: ParsedNode, context: BuildContext): VellumNode {
  if (node.type === 'Conditional') {
    return buildConditionalNode(node, context);
  }
  return buildComponentNode(node, context);
}

function buildConditionalNode(node: ParsedConditional, context: BuildContext): ConditionalNode {
  const id = context.ids.next('conditional');
  context.bindings.add(node.condition, id);
  for (const expression of node.conditionBindings) {
    context.bindings.add(expression, id);
  }
  return {
    ...createBaseProperties({}, id, [], node.position),
    kind: 'Conditional',
    condition: node.condition,
    consequent: node.consequent.map((child) => buildNode(child, context)),
    alternate: node.alternate.map((child) => buildNode(child, context)),
  };
}

function buildComponentNode(node: ParsedComponent, context: BuildContext): VellumNode {
  const { properties: explicitProperties, styleNames, positional } = collectArguments(node);
  const styleProperties = resolveStyleProperties(styleNames, context.styles, node.position);
  const properties: ResolvedProperties = { ...styleProperties, ...explicitProperties };
  const id = context.ids.next(node.kind.toLowerCase());
  const base = createBaseProperties(properties, id, styleNames, node.position);
  collectValueBindings(properties, id, context.bindings);
  for (const value of positional) {
    collectBindingsFromValue(value, id, context.bindings);
  }

  switch (node.kind) {
    case 'Panel':
    case 'Row':
    case 'Column': {
      validateProperties(properties, CONTAINER_PROPERTY_NAMES, node.position);
      const container: ContainerNode = {
        ...base,
        kind: node.kind,
        gap: expectNumber(properties.gap, 0, node.position),
        align: expectAlignment(properties.align, 'Start', node.position),
        justify: expectAlignment(properties.justify, 'Start', node.position),
        children: node.children.map((child) => buildNode(child, context)),
      };
      return container;
    }
    case 'Text': {
      validateProperties(properties, TEXT_PROPERTY_NAMES, node.position);
      const text: TextNode = {
        ...base,
        kind: 'Text',
        content: readTextSegments(positional[0], node.position),
        fontSize: expectNumber(properties.fontSize, 14, node.position),
        color: expectString(properties.color, '#FFFFFF', node.position) as ColorHex,
        fontWeight: expectNumber(properties.fontWeight, 400, node.position),
        ...optionalMaxLines(properties.maxLines, node.position),
      };
      return text;
    }
    case 'Image': {
      validateProperties(properties, IMAGE_PROPERTY_NAMES, node.position);
      const image: ImageNode = {
        ...base,
        kind: 'Image',
        source: readTextSegments(positional[0], node.position),
        size: expectVector2(properties.size, node.position),
        alt: expectString(properties.alt, '', node.position),
      };
      return image;
    }
    case 'Button': {
      validateProperties(properties, BUTTON_PROPERTY_NAMES, node.position);
      const button: ButtonNode = {
        ...base,
        kind: 'Button',
        label: readTextSegments(positional[0], node.position),
        onClick: readClickAction(properties.onClick, node.position),
        backgroundColor: expectString(properties.backgroundColor, '#000000', node.position) as ColorHex,
        textColor: expectString(properties.textColor, '#FFFFFF', node.position) as ColorHex,
      };
      return button;
    }
    default:
      throw new ParserError('InvalidValue', `Unknown component "${node.kind}"`, node.position);
  }
}

function collectArguments(node: ParsedComponent): {
  properties: Record<string, PropertyValue>;
  styleNames: readonly string[];
  positional: readonly PropertyValue[];
} {
  const properties: Record<string, PropertyValue> = {};
  const positional: PropertyValue[] = [];
  let styleNames: readonly string[] = [];

  for (const argument of node.arguments) {
    if (argument.name === undefined) {
      positional.push(argument.value);
      continue;
    }
    if (argument.name === 'use') {
      styleNames = readStyleNames(argument.value, argument.position);
      continue;
    }
    properties[argument.name] = argument.value;
  }

  return { properties, styleNames, positional };
}

function createBaseProperties(
  properties: ResolvedProperties,
  id: NodeId,
  styleNames: readonly string[],
  position: SourcePosition,
): BaseNode {
  return {
    id,
    anchor: expectAnchor(properties.anchor, 'Center', position),
    margin: expectBoxSpacing(properties.margin, position),
    padding: expectBoxSpacing(properties.padding, position),
    visible: expectBoolean(properties.visible, true, position),
    styleNames,
  };
}

function validateProperties(
  properties: ResolvedProperties,
  allowedNames: ReadonlySet<string>,
  position: SourcePosition,
): void {
  for (const name of Object.keys(properties)) {
    if (!allowedNames.has(name)) {
      throw new ParserError('UnknownProperty', `Unknown property "${name}"`, position);
    }
  }
}

function collectValueBindings(
  properties: ResolvedProperties,
  id: NodeId,
  collector: BindingCollector,
): void {
  for (const value of Object.values(properties)) {
    collectBindingsFromValue(value, id, collector);
  }
}

function collectBindingsFromValue(value: PropertyValue, id: NodeId, collector: BindingCollector): void {
  if (isInterpolatedStringValue(value)) {
    for (const expression of value.expressions) {
      collector.add(expression, id);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const entry of value) {
      collectBindingsFromValue(entry, id, collector);
    }
  }
}

function readStyleNames(value: PropertyValue, position: SourcePosition): readonly string[] {
  if (typeof value === 'string') {
    return [value];
  }
  if (isIdentifierValue(value)) {
    return [value.name];
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry) => readStyleNames(entry, position));
  }
  throw new ParserError('InvalidValue', 'Expected a style name', position);
}

function readTextSegments(value: PropertyValue | undefined, position: SourcePosition): readonly TextSegment[] {
  if (value === undefined) {
    return [];
  }
  if (typeof value === 'string') {
    return [{ kind: 'Literal', value }];
  }
  if (isInterpolatedStringValue(value)) {
    return value.segments;
  }
  throw new ParserError('InvalidValue', 'Expected a string value', position);
}

function readClickAction(value: PropertyValue | undefined, position: SourcePosition): ClickAction {
  const name = typeof value === 'string'
    ? value
    : value !== undefined && isIdentifierValue(value)
      ? value.name
      : undefined;
  if (name === undefined || name.length === 0) {
    throw new ParserError('InvalidValue', 'Button requires an onClick handler', position);
  }
  return { kind: 'EmitEvent', name };
}

function expectString(value: PropertyValue | undefined, fallback: string, position: SourcePosition): string {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value === 'string') {
    return value;
  }
  throw new ParserError('InvalidValue', 'Expected a string value', position);
}

function expectNumber(value: PropertyValue | undefined, fallback: number, position: SourcePosition): number {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value === 'number') {
    return value;
  }
  throw new ParserError('InvalidValue', 'Expected a number value', position);
}

function expectBoolean(value: PropertyValue | undefined, fallback: boolean, position: SourcePosition): boolean {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value === 'boolean') {
    return value;
  }
  throw new ParserError('InvalidValue', 'Expected a boolean value', position);
}

function expectAnchor(value: PropertyValue | undefined, fallback: Anchor, position: SourcePosition): Anchor {
  const name = readEnumName(value, fallback, position);
  if (ANCHOR_VALUES.includes(name as Anchor)) {
    return name as Anchor;
  }
  throw new ParserError('InvalidValue', `Unknown anchor "${name}"`, position);
}

function expectAlignment(value: PropertyValue | undefined, fallback: Alignment, position: SourcePosition): Alignment {
  const name = readEnumName(value, fallback, position);
  if (ALIGNMENT_VALUES.includes(name as Alignment)) {
    return name as Alignment;
  }
  throw new ParserError('InvalidValue', `Unknown alignment "${name}"`, position);
}

function readEnumName(value: PropertyValue | undefined, fallback: string, position: SourcePosition): string {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value === 'string') {
    return value;
  }
  if (isIdentifierValue(value)) {
    return value.name;
  }
  throw new ParserError('InvalidValue', 'Expected an enum value', position);
}

function expectBoxSpacing(value: PropertyValue | undefined, position: SourcePosition): BoxSpacing {
  if (value === undefined) {
    return 0;
  }
  if (typeof value === 'number') {
    return value;
  }
  if (Array.isArray(value)) {
    const numbers = readNumbers(value, position);
    if (numbers.length === 1) {
      return numbers[0] as number;
    }
    if (numbers.length === 2) {
      return [numbers[0] as number, numbers[1] as number];
    }
    if (numbers.length === 4) {
      return [numbers[0] as number, numbers[1] as number, numbers[2] as number, numbers[3] as number];
    }
  }
  throw new ParserError('InvalidValue', 'Expected a box spacing value', position);
}

function expectVector2(value: PropertyValue | undefined, position: SourcePosition): Vector2 {
  if (value === undefined) {
    return [0, 0];
  }
  if (Array.isArray(value) && value.length === 2) {
    const numbers = readNumbers(value, position);
    return [numbers[0] as number, numbers[1] as number];
  }
  throw new ParserError('InvalidValue', 'Expected a [width, height] value', position);
}

function readNumbers(values: readonly PropertyValue[], position: SourcePosition): readonly number[] {
  return values.map((value) => expectNumber(value, 0, position));
}

function optionalMaxLines(value: PropertyValue | undefined, position: SourcePosition): { maxLines?: number } {
  return value === undefined ? {} : { maxLines: expectNumber(value, 0, position) };
}

function isIdentifierValue(value: PropertyValue): value is IdentifierValue {
  return typeof value === 'object' && value !== null && 'kind' in value && value.kind === 'Identifier';
}

function isInterpolatedStringValue(value: PropertyValue): value is InterpolatedStringValue {
  return typeof value === 'object' && value !== null && 'kind' in value && value.kind === 'InterpolatedString';
}
