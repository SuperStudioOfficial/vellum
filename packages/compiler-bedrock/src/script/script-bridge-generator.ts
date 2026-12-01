import type { VellumDocument } from '@vellum-ui/core';
import { emitScriptBridge } from './bridge-emitter.js';
import { createBridgeModel } from './bridge-model.js';
import type { BridgeModel } from './bridge-model.js';

export class ScriptBridgeGenerator {
  private readonly namespace: string;

  constructor(namespace: string) {
    this.namespace = namespace;
  }

  generate(document: VellumDocument): string {
    const model: BridgeModel = createBridgeModel(document, this.namespace);
    return emitScriptBridge(model);
  }
}
