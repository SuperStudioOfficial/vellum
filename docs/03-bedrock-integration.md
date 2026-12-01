# 03 — Bedrock Integration

The Bedrock target produces resource pack UI JSON, a screen registry, and a TypeScript script bridge. Minecraft loads JavaScript from behavior packs, so bundle or transpile the generated `.bridge.ts` into your behavior pack's script entry.

## Build Outputs

With the default configuration, `vellum build` writes:

- `build/resource_pack/ui/<name>_ui.json` — generated vanilla-style JSON UI control map.
- `build/resource_pack/ui/_ui_defs.json` — screen registry merged across all sources.
- `build/behavior_pack/scripts/vellum/<name>.bridge.ts` — generated script bridge.

For the canonical `main_hud.vlm`, the registry is:

```json
{
  "vellum_main_hud": "vellum/main_hud_ui"
}
```

The registry key is `<namespace>_<source base name>` and its value is `<namespace>/<source base name>_ui`. It is derived from file names, not from the `document` metadata name.

## Pack Placement

Use an existing Bedrock pack with a valid `manifest.json`. Vellum does not generate pack manifests.

Place the generated files under the `com.mojang` directory for your platform:

- Resource pack: `<minecraft>/games/com.mojang/development_resource_packs/<pack>/ui/<name>_ui.json`
- Resource pack registry: `<minecraft>/games/com.mojang/development_resource_packs/<pack>/ui/_ui_defs.json`
- Behavior pack bridge: `<minecraft>/games/com.mojang/development_behavior_packs/<pack>/scripts/vellum/<name>.bridge.ts`
- Bundled script entry: `<minecraft>/games/com.mojang/development_behavior_packs/<pack>/scripts/<entry>.js`

The exact parent path depends on the Bedrock edition and installation. Find the directory that contains `development_resource_packs` and `development_behavior_packs`, then work inside it.

## Beta APIs

The generated bridge imports `@minecraft/server` and `@minecraft/server-ui`. Enable **Beta APIs** in the world experiments, and declare a script module in the behavior pack `manifest.json` that points to your bundled JavaScript entry.

The bridge itself is TypeScript. It is not loaded directly by Minecraft.

## Control Mapping

| `.vlm` Node | Bedrock Control |
| --- | --- |
| `Panel` | `panel` |
| `Row` | `stack_panel` with `orientation: "horizontal"` |
| `Column` | `stack_panel` with `orientation: "vertical"` |
| `Text` | `label` with a generated text binding |
| `Image` | `image` with a generated texture binding |
| `Button` | `button` with `default`, `hover`, and `pressed` states plus a label child |

Anchors are mapped to Bedrock anchors such as `top_left`, `top_middle`, and `bottom_right`. Margin becomes `offset`; padding is emitted as four values. Conditionals become visibility bindings on their emitted variants.

The UI JSON is a top-level control map instead of an internal envelope. Root variants are named `<namespace>_root`, `<namespace>_root_2`, and so on. Nested children remain in named `controls` arrays so the file matches vanilla JSON UI structure:

```json
{
  "vellum_root": {
    "type": "panel",
    "controls": [
      {
        "vellum_text_1": {
          "type": "label",
          "text": "#vellum_text_1_text"
        }
      }
    ]
  }
}
```

The `_ui_defs.json` registry continues to map a screen ID such as `vellum_main_hud` to `vellum/main_hud_ui`.

## HUD Versus Custom Screen

### HUD

Use the resource pack output for HUD-style layouts. The generated control map supplies structure, anchors, padding, text bindings, and visibility bindings. Your behavior pack script supplies the state those bindings read.

Vellum does not install a Bedrock HUD controller. Register and update the generated binding names in your own script layer. The generated bridge exports `vellumBindings`, `evaluateBinding`, and `resolveBindingValues` as helpers for that work.

`resolveBindingValues` keys values by the binding root name. When two expressions share a root, such as `player.hp` and `player.hp > 0`, call `evaluateBinding(state, expression)` directly for the exact expression you need.

### Custom Screen

`showVellumScreen` uses `ActionFormData` from `@minecraft/server-ui`. It builds buttons from `.vlm` button labels and dispatches the selected button to the matching handler in `vellumClickHandlers`.

```typescript
import { system, type Player } from "@minecraft/server";
import {
  evaluateBinding,
  registerVellumClickHandlers,
  showVellumScreen,
  vellumClickHandlers
} from "./vellum/main_hud.bridge";

const state = {
  player: { hp: 20, maxHp: 20 }
};

function buy(player: Player): void {
  player.sendMessage(`HP: ${evaluateBinding(state, "player.hp")}`);
}

function sell(player: Player): void {
  player.sendMessage("Sale complete");
}

vellumClickHandlers.buyItem = buy;
vellumClickHandlers.sellItem = sell;

registerVellumClickHandlers();

system.afterEvents.scriptEventReceive.subscribe((event) => {
  if (event.id === "vellum:open") {
    showVellumScreen(event.sourceEntity as Player, state, vellumClickHandlers);
  }
});
```

## Events and Data Flow

| Source | Generated Artifact | Runtime Use |
| --- | --- | --- |
| `Text("HP: ${player.hp}")` | JSON UI text binding and `vellumBindings` entry | Update state in script; read with `evaluateBinding`. |
| `if (player.hp > 0)` | JSON UI visibility binding | Drive `#<control>_visible` from script state. |
| `Button("Buy", onClick: buyItem)` | `vellumClickTargets` entry | Assign `vellumClickHandlers.buyItem`, or send `vellum:click` with message `buyItem`. |
| `document "Main HUD"` | `vellumTitle` | Form title used by `showVellumScreen`. |

`registerVellumClickHandlers` listens for script events with ID `vellum:click` and uses `event.message` as the handler name. `showVellumScreen` calls handlers directly from the form result, so both paths work without duplicate handler logic.

Continue with [04 — Java Fabric Integration](./04-java-fabric-integration.md) for the Java target.

---

Previous: [02 — VLM Syntax Reference](./02-vlm-syntax-reference.md) · Next: [04 — Java Fabric Integration](./04-java-fabric-integration.md)
