import type { BridgeModel } from './bridge-model.js';

export function emitScriptBridge(model: BridgeModel): string {
  const bindings = JSON.stringify(model.bindings, null, 2);
  const targets = JSON.stringify(model.buttons.map((button) => button.target), null, 2);
  const labels = JSON.stringify(model.buttons.map((button) => button.label), null, 2);

  return `import { system, type Player } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

export interface VellumState {
  [key: string]: unknown;
}

export interface VellumBinding {
  name: string;
  expression: string;
  nodeIds: string[];
}

export type VellumClickHandler = (player: Player, state: VellumState) => void;

export const vellumNamespace = ${JSON.stringify(model.namespace)};
export const vellumTitle = ${JSON.stringify(model.title)};
export const vellumEventId = ${JSON.stringify(`${model.namespace}:click`)};
export const vellumBindings: readonly VellumBinding[] = ${bindings};
export const vellumClickTargets: readonly string[] = ${targets};
export const vellumButtonLabels: readonly string[] = ${labels};
export const vellumClickHandlers: Record<string, VellumClickHandler> = {};

export function readPath(state: VellumState, path: string): unknown {
  let current: unknown = state;
  for (const segment of path.split(".")) {
    if (typeof current !== "object" || current === null) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

export function evaluateBinding(state: VellumState, expression: string): unknown {
  const comparison = /^(.+?)\\s*(>=|<=|==|!=|>|<)\\s*(.+)$/.exec(expression);
  if (comparison !== null) {
    const left = evaluateBinding(state, comparison[1] as string);
    const right = evaluateBinding(state, comparison[2] as string);
    const operator = comparison[3] as string;
    if (operator === ">=") return (left as number) >= (right as number);
    if (operator === "<=") return (left as number) <= (right as number);
    if (operator === ">") return (left as number) > (right as number);
    if (operator === "<") return (left as number) < (right as number);
    if (operator === "==") return left === right;
    return left !== right;
  }
  const numeric = Number(expression);
  if (!Number.isNaN(numeric)) {
    return numeric;
  }
  if (expression === "true") {
    return true;
  }
  if (expression === "false") {
    return false;
  }
  const quoted = /^"([^"]*)"$/.exec(expression);
  if (quoted !== null) {
    return quoted[1] as string;
  }
  return readPath(state, expression);
}

export function resolveBindingValues(state: VellumState): Record<string, string> {
  const values: Record<string, string> = {};
  for (const binding of vellumBindings) {
    values[binding.name] = String(evaluateBinding(state, binding.expression));
  }
  return values;
}

export function registerVellumClickHandlers(
  handlers: Record<string, VellumClickHandler> = vellumClickHandlers,
): void {
  system.afterEvents.scriptEventReceive.subscribe((event) => {
    if (event.id !== vellumEventId) {
      return;
    }
    const handler = handlers[event.message];
    if (handler === undefined) {
      return;
    }
    handler(event.sourceEntity as Player, {});
  });
}

export function showVellumScreen(
  player: Player,
  state: VellumState,
  handlers: Record<string, VellumClickHandler> = vellumClickHandlers,
): void {
  const form = new ActionFormData().title(vellumTitle);
  const values = resolveBindingValues(state);
  const labels = vellumButtonLabels.map((label) =>
    label.replace(/\\{([A-Za-z0-9_]+)\\}/g, (match, key: string) => values[key] ?? match),
  );
  for (const label of labels) {
    form.button(label);
  }
  form.show(player).then((result) => {
    if (result.canceled || result.selection === undefined) {
      return;
    }
    const target = vellumClickTargets[result.selection];
    if (target === undefined) {
      return;
    }
    const handler = handlers[target];
    if (handler !== undefined) {
      handler(player, state);
    }
  });
}
`;
}
