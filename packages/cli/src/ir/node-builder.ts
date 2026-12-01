import type { ResolvedLayoutNode, ResolvedNode } from '@vellum-ui/core';
import type {
  UniversalIrAlignment,
  UniversalIrAnchor,
  UniversalIrNode,
  UniversalIrSpacing,
} from './types.js';

export function createIrNode(resolved: ResolvedLayoutNode): UniversalIrNode {
  const layout = resolved.layout;
  return {
    id: resolved.node.id,
    kind: resolved.node.kind,
    anchor: createAnchor(layout.anchor),
    margin: createSpacing(layout.margin),
    padding: createSpacing(layout.padding),
    visible: layout.visible,
    conditions: [...resolved.conditions],
    gap: layout.gap,
    align: createAlignment(layout.align),
    justify: createAlignment(layout.justify),
    props: createProps(resolved.node),
    children: resolved.children.map(createIrNode),
  };
}

export function createDefaultAnchor(): UniversalIrAnchor {
  return { x: 0.5, y: 0.5, horizontal: 'center', vertical: 'center' };
}

export function createDefaultSpacing(): UniversalIrSpacing {
  return { top: 0, right: 0, bottom: 0, left: 0 };
}

export function createDefaultAlignment(): UniversalIrAlignment {
  return { offset: 0, stretch: false };
}

function createAnchor(anchor: UniversalIrAnchor): UniversalIrAnchor {
  return { x: anchor.x, y: anchor.y, horizontal: anchor.horizontal, vertical: anchor.vertical };
}

function createSpacing(spacing: readonly [number, number, number, number]): UniversalIrSpacing {
  return { top: spacing[0], right: spacing[1], bottom: spacing[2], left: spacing[3] };
}

function createAlignment(alignment: UniversalIrAlignment): UniversalIrAlignment {
  return { offset: alignment.offset, stretch: alignment.stretch };
}

function createProps(node: ResolvedNode): Record<string, unknown> {
  const styleNames = [...node.styleNames];
  switch (node.kind) {
    case 'Panel':
    case 'Row':
    case 'Column':
      return { styleNames, gap: node.gap, align: node.align, justify: node.justify };
    case 'Text':
      return {
        styleNames,
        content: node.content.map((segment) => ({ ...segment })),
        fontSize: node.fontSize,
        color: node.color,
        fontWeight: node.fontWeight,
        ...(node.maxLines === undefined ? {} : { maxLines: node.maxLines }),
      };
    case 'Image':
      return {
        styleNames,
        source: node.source.map((segment) => ({ ...segment })),
        size: [...node.size],
        alt: node.alt,
      };
    case 'Button':
      return {
        styleNames,
        label: node.label.map((segment) => ({ ...segment })),
        onClick: { ...node.onClick },
        backgroundColor: node.backgroundColor,
        textColor: node.textColor,
      };
  }
}
