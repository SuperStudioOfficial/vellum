import type { ColorHex } from '../types/color-hex.js';
import type { Vector2 } from '../types/vector2.js';
import type { BaseNode } from './base-node.js';
import type { TextSegment } from './text-segment.js';

export type LeafKind = 'Text' | 'Image' | 'Button';

export type ClickActionKind = 'UpdateState' | 'Navigate' | 'EmitEvent';

export interface ClickAction {
  readonly kind: ClickActionKind;
  readonly name: string;
  readonly payload?: Readonly<Record<string, string>>;
}

export interface TextNode extends BaseNode {
  readonly kind: 'Text';
  readonly content: readonly TextSegment[];
  readonly fontSize: number;
  readonly color: ColorHex;
  readonly fontWeight: number;
  readonly maxLines?: number;
}

export interface ImageNode extends BaseNode {
  readonly kind: 'Image';
  readonly source: readonly TextSegment[];
  readonly size: Vector2;
  readonly alt: string;
}

export interface ButtonNode extends BaseNode {
  readonly kind: 'Button';
  readonly label: readonly TextSegment[];
  readonly onClick: ClickAction;
  readonly backgroundColor: ColorHex;
  readonly textColor: ColorHex;
}

export type LeafNode = TextNode | ImageNode | ButtonNode;
