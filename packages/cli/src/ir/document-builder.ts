import { resolveConditionalHierarchy, type ResolvedLayoutNode, type VellumDocument } from '@vellum-ui/core';
import {
  createDefaultAlignment,
  createDefaultAnchor,
  createDefaultSpacing,
  createIrNode,
} from './node-builder.js';
import type { UniversalIrDocument, UniversalIrNode } from './types.js';

export function buildUniversalIr(
  document: VellumDocument,
  namespace: string,
  sourceFile: string,
): UniversalIrDocument {
  const variants = resolveConditionalHierarchy(document.root);
  const first = variants[0];
  if (first === undefined) {
    throw new Error(`No layout nodes generated from ${sourceFile}`);
  }

  return {
    format: 'vellum.ir',
    version: 1,
    namespace,
    sourceFile,
    metadata: document.metadata,
    styles: document.styles,
    stateBindings: document.stateBindings,
    root: variants.length === 1 ? createIrNode(first) : createVariantRoot(variants, namespace),
  };
}

function createVariantRoot(
  variants: readonly ResolvedLayoutNode[],
  namespace: string,
): UniversalIrNode {
  return {
    id: `${namespace}_variants`,
    kind: 'VariantSet',
    anchor: createDefaultAnchor(),
    margin: createDefaultSpacing(),
    padding: createDefaultSpacing(),
    visible: true,
    conditions: [],
    gap: 0,
    align: createDefaultAlignment(),
    justify: createDefaultAlignment(),
    props: {},
    children: variants.map(createIrNode),
  };
}
