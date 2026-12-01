import type { BindingExpression } from '../types/binding-expression.js';
import type { NodeId } from './base-node.js';
import type { StyleDeclaration } from './style.js';
import type { VellumNode } from './vellum-node.js';

export interface DocumentMetadata {
  readonly name: string;
  readonly version: string;
  readonly description?: string;
  readonly author?: string;
}

export interface DetectedStateBinding {
  readonly name: string;
  readonly expression: BindingExpression;
  readonly nodeIds: readonly NodeId[];
}

export interface VellumDocument {
  readonly schemaVersion: 1;
  readonly root: VellumNode;
  readonly metadata: DocumentMetadata;
  readonly stateBindings: readonly DetectedStateBinding[];
  readonly styles: readonly StyleDeclaration[];
}
