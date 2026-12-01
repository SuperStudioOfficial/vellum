import type { JsonUiControl, JsonUiControlEntry, JsonUiDocument } from './types.js';

export function serializeJsonUi(document: JsonUiDocument): string {
  const output: Record<string, unknown> = {};
  for (const [name, control] of Object.entries(document)) {
    output[name] = serializeControl(control);
  }
  return JSON.stringify(output, null, 2);
}

function serializeControl(control: JsonUiControl): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(control)) {
    if (key === 'controls' && value !== undefined) {
      result.controls = serializeControls(value as readonly JsonUiControlEntry[]);
      continue;
    }
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

function serializeControls(entries: readonly JsonUiControlEntry[]): readonly Record<string, unknown>[] {
  return entries.map((entry) => ({ [entry.name]: serializeControl(entry.control) }));
}
