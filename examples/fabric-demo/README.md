# Vellum Fabric Demo

This module is a minimal Fabric 1.21.1 client mod that loads the compiled `main_hud.vlm.ir.json` and renders it through `VellumApi`.

## Requirements

- JDK 21
- Gradle 9.x or another Fabric Loom compatible version
- Minecraft Java 1.21.1 with Fabric Loader 0.20.1 and Fabric API

There is no Gradle wrapper in this repository. Use a system Gradle installation.

## Build

Run these commands from the repository root:

```bash
npm run build
cd packages/runtime-java
gradle build --no-daemon
cd ../../examples/fabric-demo
node ../../packages/cli/dist/index.js build --dir .
gradle build --no-daemon
```

The CLI step writes `src/main/resources/assets/vellum/ui/main_hud.vlm.ir.json` from `ui/main_hud.vlm`. The Gradle step writes `build/libs/vellum-demo-1.0.0.jar`.

## Run

Copy both `vellum-demo-1.0.0.jar` and `packages/runtime-java/build/libs/vellum-1.0.0.jar` into the `mods` folder of a Fabric 1.21.1 client, together with Fabric API.

The HUD renders the compiled document at the top-left. Press `V` to open the same document as a screen. The `Buy` and `Sell` buttons change the displayed HP value and send a chat message through `VellumContext` listeners.

See [04 — Java Fabric Integration](../../docs/04-java-fabric-integration.md) for the public API and resource loading rules.
