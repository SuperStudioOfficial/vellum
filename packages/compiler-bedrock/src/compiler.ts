import type { VellumDocument } from '@vellum-ui/core';
import type { BedrockBuildOutput, GeneratedFile } from './build-output.js';
import { JsonUiGenerator, serializeJsonUi } from './json-ui/index.js';
import { createUiDefinitionsRegistry, serializeUiDefinitionsRegistry } from './registry/index.js';
import { ScriptBridgeGenerator } from './script/index.js';

export function compileToBedrock(doc: VellumDocument, namespace: string): BedrockBuildOutput {
  const ui = new JsonUiGenerator(namespace).generate(doc);
  const uiJson = serializeJsonUi(ui);
  const uiDefinitions = createUiDefinitionsRegistry(doc, namespace);
  const uiDefinitionsJson = serializeUiDefinitionsRegistry(uiDefinitions);
  const scriptBridge = new ScriptBridgeGenerator(namespace).generate(doc);

  const files: readonly GeneratedFile[] = [
    { path: `ui/${namespace}_ui.json`, content: uiJson },
    { path: 'ui/_ui_defs.json', content: uiDefinitionsJson },
    { path: `scripts/${namespace}/bridge.ts`, content: scriptBridge },
  ];

  return {
    namespace,
    ui,
    uiJson,
    uiDefinitions,
    uiDefinitionsJson,
    scriptBridge,
    files,
  };
}
