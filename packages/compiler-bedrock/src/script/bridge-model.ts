import type { LiteralTextSegment, TextSegment, VellumDocument, VellumNode } from '@vellum-ui/core';

export interface BridgeBinding {
  readonly name: string;
  readonly expression: string;
  readonly nodeIds: readonly string[];
}

export interface BridgeButton {
  readonly target: string;
  readonly label: string;
}

export interface BridgeModel {
  readonly namespace: string;
  readonly title: string;
  readonly bindings: readonly BridgeBinding[];
  readonly buttons: readonly BridgeButton[];
}

export function createBridgeModel(document: VellumDocument, namespace: string): BridgeModel {
  const buttons: BridgeButton[] = [];
  collectButtons(document.root, buttons);

  return {
    namespace,
    title: document.metadata.name,
    bindings: document.stateBindings.map((binding) => ({
      name: binding.name,
      expression: binding.expression,
      nodeIds: binding.nodeIds,
    })),
    buttons,
  };
}

function collectButtons(node: VellumNode, buttons: BridgeButton[]): void {
  if (node.kind === 'Button') {
    buttons.push({ target: node.onClick.name, label: readLiteralText(node.label) });
    return;
  }
  if (node.kind === 'Panel' || node.kind === 'Row' || node.kind === 'Column') {
    for (const child of node.children) {
      collectButtons(child, buttons);
    }
    return;
  }
  if (node.kind === 'Conditional') {
    for (const child of [...node.consequent, ...node.alternate]) {
      collectButtons(child, buttons);
    }
  }
}

function readLiteralText(segments: readonly TextSegment[]): string {
  return segments
    .filter((segment): segment is LiteralTextSegment => segment.kind === 'Literal')
    .map((segment) => segment.value)
    .join('');
}
