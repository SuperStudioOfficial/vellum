import type { BoxSpacing } from '../types/box-spacing.js';

export type NormalizedBoxSpacing = readonly [number, number, number, number];

export function normalizeBoxSpacing(spacing: BoxSpacing): NormalizedBoxSpacing {
  if (typeof spacing === 'number') {
    return [spacing, spacing, spacing, spacing];
  }
  if (spacing.length === 4) {
    return [spacing[0] as number, spacing[1] as number, spacing[2] as number, spacing[3] as number];
  }
  if (spacing.length === 2) {
    const vertical = spacing[0] as number;
    const horizontal = spacing[1] as number;
    return [vertical, horizontal, vertical, horizontal];
  }
  const value = spacing[0] as number;
  return [value, value, value, value];
}
