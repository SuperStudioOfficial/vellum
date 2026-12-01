import type { NormalizedAnchor } from '@vellum-ui/core';
import type { JsonUiAnchor } from './types.js';

const ANCHOR_TABLE: Readonly<Record<string, JsonUiAnchor>> = {
  'left_top': 'top_left',
  'center_top': 'top_middle',
  'right_top': 'top_right',
  'left_center': 'left_middle',
  'center_center': 'center',
  'right_center': 'right_middle',
  'left_bottom': 'bottom_left',
  'center_bottom': 'bottom_middle',
  'right_bottom': 'bottom_right',
};

export function toBedrockAnchor(anchor: NormalizedAnchor): JsonUiAnchor {
  return ANCHOR_TABLE[`${anchor.horizontal}_${anchor.vertical}`] ?? 'center';
}
