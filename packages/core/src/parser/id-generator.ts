import type { NodeId } from '../ast/base-node.js';

export class NodeIdGenerator {
  private readonly counters = new Map<string, number>();

  next(prefix: string): NodeId {
    const nextValue = (this.counters.get(prefix) ?? 0) + 1;
    this.counters.set(prefix, nextValue);
    return `${prefix}-${nextValue}`;
  }
}
