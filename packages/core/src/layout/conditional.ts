import type { BindingExpression } from '../types/binding-expression.js';
import type { ConditionalNode } from '../ast/conditional-node.js';
import type { VellumNode } from '../ast/vellum-node.js';
import { normalizeLayoutProperties } from './layout-properties.js';
import type { NormalizedLayoutProperties } from './layout-properties.js';

export type ResolvedNode = Exclude<VellumNode, ConditionalNode>;

export interface ResolvedLayoutNode {
  readonly node: ResolvedNode;
  readonly layout: NormalizedLayoutProperties;
  readonly conditions: readonly BindingExpression[];
  readonly children: readonly ResolvedLayoutNode[];
}

export function negateCondition(condition: BindingExpression): BindingExpression {
  return `!(${condition})`;
}

export function resolveConditionalHierarchy(root: VellumNode): readonly ResolvedLayoutNode[] {
  if (isConditional(root)) {
    const consequent = root.consequent.flatMap((child) =>
      resolveConditionalHierarchy(child).map((node) => extendConditions(node, root.condition)),
    );
    const alternate = root.alternate.flatMap((child) =>
      resolveConditionalHierarchy(child).map((node) => extendConditions(node, negateCondition(root.condition))),
    );
    return [...consequent, ...alternate];
  }

  return [buildResolvedNode(root, [])];
}

function isConditional(node: VellumNode): node is ConditionalNode {
  return node.kind === 'Conditional';
}

function buildResolvedNode(
  node: ResolvedNode,
  conditions: readonly BindingExpression[],
): ResolvedLayoutNode {
  const children = isContainer(node)
    ? node.children.flatMap((child) => resolveConditionalHierarchy(child))
    : [];

  const layout = normalizeLayoutProperties({
    anchor: node.anchor,
    margin: node.margin,
    padding: node.padding,
    visible: node.visible,
    ...(isContainer(node) ? { gap: node.gap, align: node.align, justify: node.justify } : {}),
  });

  return { node, layout, conditions, children };
}

function extendConditions(
  node: ResolvedLayoutNode,
  condition: BindingExpression,
): ResolvedLayoutNode {
  return { ...node, conditions: [condition, ...node.conditions] };
}

function isContainer(node: VellumNode): node is Extract<VellumNode, { children: readonly unknown[] }> {
  return node.kind === 'Panel' || node.kind === 'Row' || node.kind === 'Column';
}
