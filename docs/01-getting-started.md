# 01 — Getting Started

This guide covers the supported workflow in this repository: install the workspace CLI, initialize a project, inspect the generated files, and run the first build.

## Prerequisites

| Tool | Requirement | Used For |
| --- | --- | --- |
| Node.js | 20 LTS or newer | CLI, compiler, and TypeScript tests |
| JDK | 21 | Java runtime compilation and tests |
| Gradle | 9.x or a Loom-compatible version | Java runtime build; this repository has no wrapper |
| Minecraft Bedrock | Beta APIs enabled | Running generated BP scripts and forms |
| Minecraft Java + Fabric | 1.21.1 or newer | Running `.vlm.ir.json` through `vellum-runtime` |

Only Node.js is required for `.vlm` compilation. JDK 21 and Gradle are needed when working on the Java runtime.

## Install the CLI

The CLI is published on JSR as `@vellum-ui/cli` and on npm as `@vellum-ui/cli`.

### Option 1 — Global command (recommended)

Install the npm package globally to get the `vellum` executable on your `PATH`:

```bash
npm install -g @vellum-ui/cli
vellum help
```

JSR's npm compatibility package exposes the module API but does not create the global `vellum` binary. Use the global npm install for command-line work.

### Option 2 — JSR project dependencies

Install the JSR CLI once with `npm install -g jsr`, then add the compiler packages to a Node project:

```bash
jsr add @vellum-ui/core @vellum-ui/compiler-bedrock @vellum-ui/cli
```

Each module is available through its own subpath, for example:

```typescript
import { compileVlmToAst } from '@vellum-ui/core/parser';
import { compileToBedrock } from '@vellum-ui/compiler-bedrock';
```

### Option 3 — Repository checkout

If you are working directly from the source repository, build the workspace first:

```bash
npm install
npm run build
node packages/cli/dist/bin.js help
```

## Initialize a Project

```bash
vellum init --dir my-ui
cd my-ui
```

`init` creates two files if they do not already exist. It never overwrites existing project files.

`vellum.config.json`:

```json
{
  "namespace": "vellum",
  "inputDir": "ui",
  "targets": [
    "bedrock",
    "ir"
  ],
  "bedrockResourcePackDir": "build/resource_pack/ui",
  "bedrockBehaviorPackDir": "build/behavior_pack/scripts/vellum",
  "javaAssetsDir": "build/java/assets/vellum"
}
```

`ui/main_hud.vlm`:

```xml
style Card {
  padding: [4, 8],
  anchor: TopLeft
}

document "Main HUD" version "1.0.0"

Panel(use: Card, gap: 4) {
  Text("HP: ${player.hp}", color: "#FF5555", fontSize: 12)
  Row(gap: 2) {
    Button("Buy", onClick: buyItem)
    Button("Sell", onClick: sellItem)
  }
  if (player.hp > 0) {
    Text("Alive", color: "#55FF55")
  } else {
    Text("Defeat", color: "#FF5555")
  }
}
```

Configuration fields:

- `namespace`: resource namespace used in output names and Bedrock screen IDs.
- `inputDir`: directory scanned recursively for `.vlm` files.
- `targets`: only `bedrock` and `ir` are accepted.
- `bedrockResourcePackDir`: destination for UI JSON and `_ui_defs.json`.
- `bedrockBehaviorPackDir`: destination for generated script bridges.
- `javaAssetsDir`: destination for Universal IR files.

Missing fields fall back to the defaults above. Empty strings and unknown targets are configuration errors.

## Project Layout

After `init` and a successful build, a project looks like this:

- `vellum.config.json` — build configuration.
- `ui/main_hud.vlm` — source document.
- `build/resource_pack/ui/main_hud_ui.json` — generated Bedrock control document.
- `build/resource_pack/ui/_ui_defs.json` — Bedrock screen registry.
- `build/behavior_pack/scripts/vellum/main_hud.bridge.ts` — generated Bedrock script bridge.
- `build/java/assets/vellum/main_hud.vlm.ir.json` — Universal IR for the Java runtime.

Output file names use the source file base name, not the document metadata name. A source named `inventory.vlm` produces `inventory_ui.json`, `inventory.bridge.ts`, and `inventory.vlm.ir.json`.

## First Build

Run the build inside the project root, or pass the project root with `--dir`.

```bash
vellum build
```

For a project initialized with the default template and targets:

```bash
Built 1 screen(s), wrote 4 file(s).
```

The build discovers `.vlm` files recursively in `inputDir`, sorts them by name, compiles each one to an AST, and then emits the configured targets. If `inputDir` does not exist, the build reports zero screens and writes no target files.

Use `watch` during UI iteration. It performs an initial build and rebuilds after `.vlm` changes using an 80 ms debounce.

```bash
vellum watch
```

Continue with [02 — VLM Syntax Reference](./02-vlm-syntax-reference.md) to learn the language.

---

Previous: [README](../README.md) · Next: [02 — VLM Syntax Reference](./02-vlm-syntax-reference.md)
