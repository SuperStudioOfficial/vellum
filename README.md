# Vellum

[![License: MIT](https://img.shields.io/badge/License-MIT-ff4fd8?style=for-the-badge)](./LICENSE)
[![Java 21](https://img.shields.io/badge/Java-21-00f0ff?style=for-the-badge)](https://docs.oracle.com/en/java/javase/21/)
[![Fabric](https://img.shields.io/badge/Platform-Fabric-cbdbfb?style=for-the-badge)](https://fabricmc.net/)
[![Bedrock](https://img.shields.io/badge/Platform-Bedrock-ffb000?style=for-the-badge)](https://learn.microsoft.com/minecraft/creator/)

> **Write once, render anywhere.** A declarative UI framework for Minecraft Java Edition and Bedrock Edition.

## Vision

Minecraft UI work is usually duplicated: JSON UI for Bedrock, Java screen code for Fabric, and separate state plumbing for each. Vellum replaces that split with one typed `.vlm` document. The compiler turns the document into a shared Universal IR and a Bedrock output set; the Java runtime consumes the same IR directly.

The author defines structure, styles, bindings, and events once. Each platform keeps its own native rendering path.

## Features

- Declarative `.vlm` syntax with components, styles, interpolation, and conditionals.
- Strict TypeScript lexer, parser, and AST with validation at parse time.
- Universal IR (`.vlm.ir.json`) as the platform-neutral contract.
- Bedrock transpiler producing JSON UI controls, a screen registry, and a script bridge.
- Java 21 Fabric runtime with a resource-loader-backed IR loader and immediate-mode renderer.
- Shared state expressions and click events mapped to `VellumContext` on Java and generated handlers on Bedrock.
- Modular packages: `@vellum-ui/core`, `@vellum-ui/compiler-bedrock`, `@vellum-ui/cli`, and `packages/runtime-java`.

## Before and After

| Before Vellum | With Vellum |
| --- | --- |
| Hand-maintained Bedrock JSON UI controls | One `.vlm` document compiled to JSON UI controls |
| Separate Java screen layout code | The same document compiled to `.vlm.ir.json` and rendered by `VellumScreen` or `VellumHudOverlay` |
| Duplicated text, colors, and spacing | Reusable `style` declarations and typed layout properties |
| Binding logic written twice | `stateBindings` flow into the Bedrock bridge and Java `VellumContext` |
| No shared validation | Unknown components, properties, styles, and values fail during compilation |

## A Vellum Document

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

Compile flow:

```bash
vellum init --dir my-ui
vellum build --dir my-ui
```

The build discovers every `.vlm` file under `ui/`, compiles each file to an AST, then writes:

- `build/resource_pack/ui/<name>_ui.json`
- `build/resource_pack/ui/_ui_defs.json`
- `build/behavior_pack/scripts/vellum/<name>.bridge.ts`
- `build/java/assets/vellum/<name>.vlm.ir.json`

## Architecture

```mermaid
flowchart LR
    A[".vlm source"] --> B["Lexer"]
    B --> C["Parser"]
    C --> D["AST"]
    D --> E["Universal IR<br/>.vlm.ir.json"]
    D --> F["Bedrock Transpiler"]
    F --> G["RP JSON UI<br/>BP Script Bridge"]
    E --> H["Java Runtime Renderer<br/>Fabric 1.21.1+"]
    G --> I["Bedrock Edition"]
    H --> J["Java Edition"]
```

## Quick Start

Prerequisites: Node.js 20 LTS or newer. Add JDK 21 and Gradle 9.x when building or using the Java runtime.

Install the CLI from npm so the `vellum` command is available globally:

```bash
npm install -g @vellum-ui/cli
```

The compiler packages are published on JSR. Install the JSR CLI with `npm install -g jsr` when you want to consume them directly:

```bash
jsr add @vellum-ui/core @vellum-ui/compiler-bedrock
```

Then initialize and build a project:

```bash
vellum help
vellum init --dir my-ui
vellum build --dir my-ui
```

`--dir` is optional when the command is run inside the project root. `vellum watch` rebuilds on `.vlm` changes.

For Bedrock, copy the generated resource pack and behavior pack output into a pack directory under `com.mojang` that already has a valid `manifest.json`. For Java, copy the IR file into `src/main/resources/assets/<namespace>/ui/` and load it with `VellumApi`. A runnable Fabric example is available in [`examples/fabric-demo`](./examples/fabric-demo/README.md).

## Documentation

| Module | Purpose |
| --- | --- |
| [01 — Getting Started](./docs/01-getting-started.md) | Install the CLI, initialize a project, and run the first build. |
| [02 — VLM Syntax Reference](./docs/02-vlm-syntax-reference.md) | Components, properties, styles, bindings, events, and conditionals. |
| [03 — Bedrock Integration](./docs/03-bedrock-integration.md) | Pack placement, Beta APIs, HUD versus custom screens, and script handlers. |
| [04 — Java Fabric Integration](./docs/04-java-fabric-integration.md) | Runtime dependency, IR resources, and the Java public API. |
| [05 — Architecture and IR](./docs/05-architecture-and-ir.md) | Internal pipeline, AST contracts, IR schema, and transpiler model. |
| [06 — FAQ](./docs/06-faq.md) | Design answers and troubleshooting for build and runtime issues. |
| [Fabric demo](./examples/fabric-demo/README.md) | Minimal client mod that loads and renders a compiled IR document. |

Contributor workflow and code standards are in [CONTRIBUTING.md](./CONTRIBUTING.md). Credits are in [AUTHORS.md](./AUTHORS.md).

## License

Vellum is released under the [MIT License](./LICENSE).
