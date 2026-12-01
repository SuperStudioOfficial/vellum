export { compileToBedrock } from './compiler.js';
export type { BedrockBuildOutput, GeneratedFile } from './build-output.js';
export {
  JsonUiGenerator,
  serializeJsonUi,
  toBedrockAnchor,
  mapTextSegments,
  createBindingName,
  createBindingReference,
  sanitizeName,
} from './json-ui/index.js';
export type {
  JsonUiAnchor,
  JsonUiBinding,
  JsonUiButtonState,
  JsonUiControl,
  JsonUiControlEntry,
  JsonUiDocument,
  JsonUiTextValue,
  NormalizedSpacing,
} from './json-ui/index.js';
export { ScriptBridgeGenerator, emitScriptBridge, createBridgeModel } from './script/index.js';
export type { BridgeBinding, BridgeButton, BridgeModel } from './script/index.js';
export { createUiDefinitionsRegistry, serializeUiDefinitionsRegistry } from './registry/index.js';
export type { UiDefinitionsRegistry } from './registry/index.js';
