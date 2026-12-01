import type { JsonUiControl, JsonUiControlEntry, JsonUiDocument } from './types.js';

export function serializeJsonUi(document: JsonUiDocument): string {
  const output = {
    namespace: document.namespace,
    controls: document.controls.map((entry) => ({ [entry.name]: serializeControl(entry.control) })),
  };
  return JSON.stringify(output, null, 2);
}

function serializeControl(control: JsonUiControl): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(control)) {
    if (key === 'controls' && value !== undefined) {
      result.controls = (value as readonly JsonUiControlEntry[]).map((entry) => ({
        [entry.name]: serializeControl(entry.control),
      }));
      continue;
    }
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}
