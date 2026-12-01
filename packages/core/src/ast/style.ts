import type { PropertyValue } from './value.js';

export interface StyleDeclaration {
  readonly name: string;
  readonly properties: Readonly<Record<string, PropertyValue>>;
}
