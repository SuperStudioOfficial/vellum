import { resolveConditionalHierarchy, type ResolvedLayoutNode, type VellumDocument } from '@vellum-ui/core';
import { toBedrockAnchor } from './anchors.js';
import { createBindingName, createBindingReference, sanitizeName } from './binding-name.js';
import { mapTextSegments } from './text-value.js';
import type { JsonUiBinding, JsonUiControl, JsonUiControlEntry, JsonUiDocument } from './types.js';

export class JsonUiGenerator {
  private readonly namespace: string;

  constructor(namespace: string) {
    this.namespace = namespace;
  }

  generate(document: VellumDocument): JsonUiDocument {
    const rootName = `${this.namespace}_root`;
    const entries = resolveConditionalHierarchy(document.root).map((variant, index) =>
      this.createControlEntry(variant, rootName, index),
    );
    const controls: Record<string, JsonUiControl> = {};
    for (const entry of entries) {
      controls[entry.name] = entry.control;
    }
    return controls;
  }

  private createControlEntry(
    resolved: ResolvedLayoutNode,
    nameHint: string,
    index: number,
  ): JsonUiControlEntry {
    const name = index === 0 ? nameHint : `${nameHint}_${index + 1}`;
    return { name, control: this.createControl(resolved, name) };
  }

  private createControl(resolved: ResolvedLayoutNode, controlName: string): JsonUiControl {
    const anchor = toBedrockAnchor(resolved.layout.anchor);
    const common = {
      anchor_from: anchor,
      anchor_to: anchor,
      offset: [resolved.layout.margin[3], resolved.layout.margin[0]] as const,
      padding: resolved.layout.padding,
    };
    const bindings: JsonUiBinding[] = [];
    const visibility: { visible?: string | boolean } = {};

    if (!resolved.layout.visible) {
      visibility.visible = false;
    }
    if (resolved.conditions.length > 0) {
      const bindingName = createBindingName(controlName, 'visible');
      visibility.visible = createBindingReference(bindingName);
      bindings.push({ binding_name: createBindingReference(bindingName) });
    }

    const node = resolved.node;
    switch (node.kind) {
      case 'Panel':
        return {
          ...common,
          ...visibility,
          type: 'panel',
          controls: this.createChildren(resolved.children),
          ...this.attachBindings(bindings),
        };
      case 'Row':
        return {
          ...common,
          ...visibility,
          type: 'stack_panel',
          orientation: 'horizontal',
          controls: this.createChildren(resolved.children),
          ...this.attachBindings(bindings),
        };
      case 'Column':
        return {
          ...common,
          ...visibility,
          type: 'stack_panel',
          orientation: 'vertical',
          controls: this.createChildren(resolved.children),
          ...this.attachBindings(bindings),
        };
      case 'Text': {
        const text = mapTextSegments(node.content, controlName, 'text');
        return {
          ...common,
          ...visibility,
          type: 'label',
          text: text.value,
          ...this.attachBindings([...bindings, ...text.bindings]),
        };
      }
      case 'Image': {
        const image = mapTextSegments(node.source, controlName, 'texture');
        return {
          ...common,
          ...visibility,
          type: 'image',
          texture: image.value,
          ...this.attachBindings([...bindings, ...image.bindings]),
        };
      }
      case 'Button': {
        const label = mapTextSegments(node.label, controlName, 'text');
        const labelControl: JsonUiControlEntry = {
          name: `${controlName}_label`,
          control: {
            type: 'label',
            text: label.value,
            ...this.attachBindings(label.bindings),
          },
        };
        return {
          ...common,
          ...visibility,
          type: 'button',
          default: { state: 'default' },
          hover: { state: 'hover' },
          pressed: { state: 'pressed' },
          controls: [labelControl],
          ...this.attachBindings(bindings),
        };
      }
    }
  }

  private createChildren(children: readonly ResolvedLayoutNode[]): readonly JsonUiControlEntry[] {
    return children.map((child, index) =>
      this.createControlEntry(child, `${this.namespace}_${sanitizeName(child.node.id)}`, index),
    );
  }

  private attachBindings(bindings: readonly JsonUiBinding[]): { bindings?: readonly JsonUiBinding[] } {
    return bindings.length === 0 ? {} : { bindings };
  }
}
