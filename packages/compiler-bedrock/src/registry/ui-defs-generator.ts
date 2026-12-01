import type { VellumDocument } from '@vellum-ui/core';

export type UiDefinitionsRegistry = Readonly<Record<string, string>>;

export function createUiDefinitionsRegistry(document: VellumDocument, namespace: string): UiDefinitionsRegistry {
  const screenName = `${namespace}_${sanitizeDocumentName(document.metadata.name)}`;
  return { [screenName]: `${namespace}/${screenName}` };
}

export function serializeUiDefinitionsRegistry(registry: UiDefinitionsRegistry): string {
  return JSON.stringify(registry, null, 2);
}

function sanitizeDocumentName(name: string): string {
  const sanitized = name.replace(/[^A-Za-z0-9_]/g, '_').replace(/^_+|_+$/g, '');
  return sanitized.length === 0 ? 'screen' : sanitized;
}
