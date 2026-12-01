import type { JsonUiDocument } from './json-ui/index.js';
import type { UiDefinitionsRegistry } from './registry/index.js';

export interface GeneratedFile {
  readonly path: string;
  readonly content: string;
}

export interface BedrockBuildOutput {
  readonly namespace: string;
  readonly ui: JsonUiDocument;
  readonly uiJson: string;
  readonly uiDefinitions: UiDefinitionsRegistry;
  readonly uiDefinitionsJson: string;
  readonly scriptBridge: string;
  readonly files: readonly GeneratedFile[];
}
