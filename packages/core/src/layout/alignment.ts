import type { Alignment } from '../types/alignment.js';

export interface NormalizedAlignment {
  readonly offset: number;
  readonly stretch: boolean;
}

const ALIGNMENT_TABLE: Readonly<Record<Alignment, NormalizedAlignment>> = {
  Start: { offset: 0, stretch: false },
  Center: { offset: 0.5, stretch: false },
  End: { offset: 1, stretch: false },
  Stretch: { offset: 0, stretch: true },
};

export function resolveAlignment(alignment: Alignment): NormalizedAlignment {
  return ALIGNMENT_TABLE[alignment];
}
