import type { UniversalIrDocument } from './types.js';

export function serializeUniversalIr(ir: UniversalIrDocument): string {
  return `${JSON.stringify(ir, null, 2)}\n`;
}
