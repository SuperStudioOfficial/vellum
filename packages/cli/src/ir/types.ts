import type { DetectedStateBinding, DocumentMetadata, StyleDeclaration } from '@vellum-ui/core';

export interface UniversalIrAnchor {
  readonly x: number;
  readonly y: number;
  readonly horizontal: string;
  readonly vertical: string;
}

export interface UniversalIrSpacing {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

export interface UniversalIrAlignment {
  readonly offset: number;
  readonly stretch: boolean;
}

export interface UniversalIrNode {
  readonly id: string;
  readonly kind: string;
  readonly anchor: UniversalIrAnchor;
  readonly margin: UniversalIrSpacing;
  readonly padding: UniversalIrSpacing;
  readonly visible: boolean;
  readonly conditions: readonly string[];
  readonly gap: number;
  readonly align: UniversalIrAlignment;
  readonly justify: UniversalIrAlignment;
  readonly props: Readonly<Record<string, unknown>>;
  readonly children: readonly UniversalIrNode[];
}

export interface UniversalIrDocument {
  readonly format: 'vellum.ir';
  readonly version: 1;
  readonly namespace: string;
  readonly sourceFile: string;
  readonly metadata: DocumentMetadata;
  readonly styles: readonly StyleDeclaration[];
  readonly stateBindings: readonly DetectedStateBinding[];
  readonly root: UniversalIrNode;
}
