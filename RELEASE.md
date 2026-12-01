# Release Notes — Vellum v0.1.1

**Release Date:** December 1, 2026  
**License:** MIT  
**Maintainers:** Super Studio Production (Core Development) & Super Studio Tools (Tooling & Infrastructure)

---

Vellum **v0.1.0** marks the inaugural public release of our cross-platform declarative UI framework for **Minecraft: Java Edition** and **Minecraft: Bedrock Edition**. Built around a single typed `.vlm` authoring format, Vellum eliminates duplicated UI definitions by compiling one source document into both a platform-neutral Universal IR and native Bedrock Edition outputs.

---

## Added

### Core Language & Compiler (`@vellum-ui/core` `0.1.1`)
- **Lexer, Parser & Typed AST:** Implemented a strict TypeScript lexer, recursive-descent parser, and AST builder (`compileVlmToAst`) with deterministic node ID generation.
- **Declarative `.vlm` Syntax:**
  - `style` declarations and `use` composition with ordered merging and per-node property overrides.
  - Optional `document` metadata declarations (`name`, `version`, `description`, `author`).
  - Layout containers (`Panel`, `Row`, `Column`) and leaf components (`Text`, `Image`, `Button`).
  - Normalized layout properties including `anchor`, `margin`, `padding`, `visible`, `gap`, `align`, and `justify`.
- **Reactive Data Bindings:** Added `${...}` expression interpolation for `Text` content, `Image` sources, and `Button` labels, `\${` literal escaping, and automatic `stateBindings` extraction.
- **Conditionals & Flattening:** Added `if`, `else if`, and `else` control-flow blocks with `resolveConditionalHierarchy` flattening into `VariantSet` targets for both backends.
- **Compile-Time Diagnostics:** Added source-positioned error reporting for `UnexpectedCharacter`, `UnknownStyle`, `UnknownProperty`, `InvalidValue`, `ExpectedToken`, `UnexpectedToken`, and `InvalidDocument`.

### Bedrock Edition Transpiler (`@vellum-ui/compiler-bedrock` `0.1.1`)
- **JSON UI Generation:** Added `JsonUiGenerator` and `serializeJsonUi` to emit vanilla-compatible Resource Pack JSON UI control maps (`panel`, `stack_panel`, `label`, `image`, and `button`) with anchor, offset, text, texture, and visibility bindings.
- **Screen Registry:** Added `createUiDefinitionsRegistry` to generate and merge `_ui_defs.json` across all discovered `.vlm` sources.
- **Script Bridge Generation:** Added `ScriptBridgeGenerator` to emit typed Behavior Pack TypeScript bridges (`.bridge.ts`) integrating with `@minecraft/server` and `@minecraft/server-ui`, exposing `vellumTitle`, `vellumBindings`, `evaluateBinding`, `resolveBindingValues`, `vellumClickTargets`, `vellumClickHandlers`, `registerVellumClickHandlers`, and `showVellumScreen`.

### CLI Toolchain (`@vellum-ui/cli` `0.1.1`)
- **Project Commands:** Added the `vellum` binary supporting `vellum init`, `vellum build`, and debounced `vellum watch` workflows.
- **Configuration & Discovery:** Added `vellum.config.json` resolution with recursive `.vlm` discovery under `inputDir` and configurable output directories for `bedrock` and `ir` targets.
- **Universal IR Emission:** Added `UniversalIrDocument` (`format: "vellum.ir"`, `version: 1`) serialization to `.vlm.ir.json`.

### Java 21 Fabric Runtime (`packages/runtime-java` / `vellum-runtime` `1.0.0`)
- **Fabric Client Integration:** Added a Java 21 client runtime targeting Minecraft `1.21.1+` and Fabric Loader `>= 0.20.1`.
- **IR Loading & Resolution:** Added `IrLoader` (with `assets/<namespace>/ui/<document>.vlm.ir.json` resolution and legacy fallback), `StyleResolver`, `LayoutSolver`, and `ExpressionResolver`.
- **Immediate-Mode Rendering & Public API:** Added `VellumRenderer`, `VellumScreen`, `VellumHudOverlay`, `VellumContext` state/event bindings, and the `VellumApi` entry point (`load`, `registerHud`, `openScreen`).

### Examples & Documentation
- **Fabric Demo Mod:** Added a runnable client example in `examples/fabric-demo` demonstrating HUD overlay rendering, keybound screen presentation, and interactive `VellumContext` state updates.
- **Documentation Suite:** Added comprehensive guides in `docs/` covering Getting Started, `.vlm` Syntax Reference, Bedrock Integration, Java/Fabric Integration, Architecture & IR, and FAQ, alongside `README.md`, `CONTRIBUTING.md`, `AUTHORS.md`, and `LICENSE`.

