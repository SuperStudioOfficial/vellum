import type { NodeId } from '../ast/base-node.js';
import type { DetectedStateBinding } from '../ast/vellum-document.js';
import type { BindingExpression } from '../types/binding-expression.js';

export class BindingCollector {
  private readonly usages = new Map<BindingExpression, Set<NodeId>>();

  add(expression: BindingExpression, nodeId: NodeId): void {
    const existing = this.usages.get(expression);
    if (existing === undefined) {
      this.usages.set(expression, new Set([nodeId]));
      return;
    }
    existing.add(nodeId);
  }

  toRecords(): readonly DetectedStateBinding[] {
    return Array.from(this.usages, ([expression, nodeIds]) => ({
      name: extractRootName(expression),
      expression,
      nodeIds: Array.from(nodeIds),
    }));
  }
}

function extractRootName(expression: BindingExpression): string {
  const match = /^[A-Za-z_][A-Za-z0-9_]*/.exec(expression);
  return match?.[0] ?? expression;
}
