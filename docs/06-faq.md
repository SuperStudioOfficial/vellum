# 06 — FAQ

## Why does Vellum use `.vlm` files?

`.vlm` is the single authoring format for both targets. It gives the compiler a typed AST with validated components, styles, bindings, and conditionals. One source can produce Bedrock JSON UI and a script bridge while also producing a Universal IR file for the Java runtime.

## How is `.vlm` different from JSON or XML?

JSON UI describes Bedrock controls directly and has no shared type system across platforms. XML is a generic markup format. `.vlm` is a focused declarative language with:

- A fixed set of components and validated properties.
- Reusable `style` declarations with `use`.
- `${...}` interpolation and `if` / `else` variants.
- Parser errors with source positions.
- A platform-neutral IR that both backends consume.

The compiler still emits JSON for Bedrock; `.vlm` is the source, not a replacement for the runtime formats.

## Does Vellum provide one server implementation for both editions?

No. Vellum shares UI authoring, AST, IR, and event names. Game logic remains platform-specific:

- Java runs in a Fabric client runtime through `VellumContext` listeners.
- Bedrock uses generated bindings and handlers with `@minecraft/server` and `@minecraft/server-ui`.

The Java runtime declares `"environment": "client"` in `fabric.mod.json`. Vellum is not a universal server-side UI renderer.

## Can I use the same state expressions on both platforms?

Use the same expression text in `.vlm`, but expect different evaluator coverage. Java's `ExpressionResolver` supports paths, literals, parentheses, unary operators, arithmetic, comparisons, equality, and boolean operators. The generated Bedrock bridge provides path reads and comparisons; add custom script logic for anything more complex.

## Does Vellum generate Bedrock `manifest.json` files?

No. Copy the generated UI and script output into a behavior or resource pack that already has a valid manifest. The generated bridge is TypeScript and must be bundled or transpiled to JavaScript before Minecraft loads it.

## Why did `vellum build` produce no files?

Check the following:

- `vellum.config.json` exists in the project directory or in the directory passed with `--dir`.
- `inputDir` points to the directory containing your `.vlm` files.
- Files end with `.vlm` and are not hidden by a different configured path.
- `targets` contains `bedrock`, `ir`, or both.

An empty or missing `inputDir` results in zero discovered screens and no target files. Unknown target values fail with a configuration error.

## Why do I get `UnknownStyle` or `UnknownProperty`?

`UnknownStyle` means `use` references a style that was not declared with `style <Name> { ... }`.

`UnknownProperty` means a property is not valid for the component. For example, `fontSize` belongs on `Text`, while `gap`, `align`, and `justify` belong on `Panel`, `Row`, or `Column`. See [02 — VLM Syntax Reference](./02-vlm-syntax-reference.md).

## How do I write a literal `${...}` in text?

Escape the dollar sign:

```xml
Text("Cost: \${gold}")
```

The compiler emits a single literal segment and records no binding.

## Why is my Java IR not found?

Place the IR at `assets/<namespace>/ui/<document>.vlm.ir.json` in the mod resources, where `<namespace>` matches the namespace used in the `ResourceLocation`. The loader also checks `assets/<namespace>/<document>.vlm.ir.json` as a fallback.

A missing resource throws `IR document not found: <id>`. Verify that the suffix is `.vlm.ir.json` and that the resource is inside a running mod's resource pack.

## Why does `gradle test` report `UP-TO-DATE`?

Gradle skips tests when inputs have not changed. Force a real execution from `packages/runtime-java`:

```bash
gradle test --rerun-tasks --no-daemon
```

This repository has no Gradle wrapper. Use a system Gradle installation compatible with Fabric Loom.

## Why is my Java HUD not interactive?

`VellumHudOverlay` skips rendering and clicking while `Minecraft.getInstance().screen` is non-null. Close the open screen first. The overlay handles left-button presses and converts GLFW coordinates to GUI scale before forwarding a click to the renderer.

A screen opened with `VellumApi.openScreen` handles clicks through `VellumScreen.mouseClicked` instead.

## Can I open a Bedrock `.vlm` directly in game?

No. Run `vellum build`, place the generated RP and BP files in a pack under `com.mojang`, enable Beta APIs, and bundle the generated bridge to JavaScript. The `.vlm` file is compiler input only.

Continue with the [README](../README.md) or return to [05 — Architecture and IR](./05-architecture-and-ir.md).

---

Previous: [05 — Architecture and IR](./05-architecture-and-ir.md) · Next: [README](../README.md)
