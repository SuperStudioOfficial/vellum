# 04 — Java Fabric Integration

The Java target consumes the Universal IR directly. The runtime is a Fabric client mod built with Java 21 and Mojang mappings.

## Compatibility

| Component | Version |
| --- | --- |
| Minecraft | 1.21.1 or newer |
| Fabric Loader | 0.20.1 or newer |
| Fabric API | 0.116.18+1.21.1 |
| Java | 21 |
| Fabric Loom | 1.17.21 |
| Runtime environment | client |

The values match `packages/runtime-java/gradle.properties` and `fabric.mod.json`.

## Build the Runtime

```bash
cd packages/runtime-java
gradle build --no-daemon
```

The local artifact is written to `packages/runtime-java/build/libs/`. The current version produces `vellum-1.0.0.jar` and `vellum-1.0.0-sources.jar`.

## Run the Fabric Demo

The [Fabric demo](../examples/fabric-demo/README.md) is a minimal client mod that uses the runtime jar and a compiled IR document. Build it from the repository root after building the runtime:

```bash
npx jsr add @superstudio/vellum-cli
npx vellum build --dir examples/fabric-demo
cd examples/fabric-demo
gradle build --no-daemon
```

The CLI step writes `examples/fabric-demo/src/main/resources/assets/vellum/ui/main_hud.vlm.ir.json`. The Gradle step writes `examples/fabric-demo/build/libs/vellum-demo-1.0.0.jar`.

Copy the demo jar, `packages/runtime-java/build/libs/vellum-1.0.0.jar`, and Fabric API into a Fabric 1.21.1 client `mods` folder. The HUD renders at the top-left. Press `V` to open the same document as a screen. `Buy` and `Sell` update the HP value through `VellumContext` listeners.

## Add the Dependency

For local development, depend on the built runtime jar:

```groovy
plugins {
    id 'fabric-loom' version '1.17.21'
}

repositories {
    mavenCentral()
}

dependencies {
    minecraft "com.mojang:minecraft:1.21.1"
    mappings loom.officialMojangMappings()
    modImplementation "net.fabricmc:fabric-loader:0.20.1"
    modImplementation "net.fabricmc.fabric-api:fabric-api:0.116.18+1.21.1"

    modImplementation files("../packages/runtime-java/build/libs/vellum-1.0.0.jar")
}

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)
    }
}
```

The runtime module is named `vellum-runtime`. When consuming a published release, replace the file dependency with its Maven coordinate and add the publisher's repository:

```groovy
dependencies {
    modImplementation "dev.vellum:vellum-runtime:<version>"
}
```

## Place the IR Resource

Copy the generated IR into your mod resources:

```bash
mkdir -p src/main/resources/assets/vellum/ui
cp build/java/assets/vellum/main_hud.vlm.ir.json src/main/resources/assets/vellum/ui/
```

The canonical location is `assets/<namespace>/ui/<document>.vlm.ir.json`. The loader also accepts legacy `assets/<namespace>/<document>.vlm.ir.json` as a fallback.

Use a `ResourceLocation` whose namespace matches the resource folder. For the default config, the ID is `vellum:main_hud`.

`IrLoader` normalizes IDs that already include `.vlm.ir.json` or an `assets/<namespace>/...` prefix, then checks the `ui/` candidate before the legacy candidate. A missing resource throws `IR document not found: <id>`.

## State and Events

`VellumContext` supplies values and click listeners:

- `variable(name, supplier)` registers a value source. The name may be an exact key or a path root such as `player`.
- `listener(action, runnable)` registers a handler name from `onClick`.
- `value(path)` resolves exact keys first, then progressively shorter prefixes with member access through maps, getters, and fields.
- `emit(action)` invokes the listener registered for that action.

`VellumRenderer` calls `emit` when a button region is clicked.

## Public API

Register a HUD overlay from a Fabric client initializer:

```java
import dev.vellum.runtime.VellumApi;
import dev.vellum.runtime.state.VellumContext;
import net.fabricmc.api.ClientModInitializer;
import net.minecraft.client.Minecraft;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;

import java.util.Map;

public final class ExampleClient implements ClientModInitializer {
    @Override
    public void onInitializeClient() {
        ResourceLocation id = ResourceLocation.fromNamespaceAndPath("vellum", "main_hud");
        VellumContext context = new VellumContext()
                .variable("player", () -> Map.of("hp", 20, "maxHp", 20))
                .listener("buyItem", () -> notify("Purchase complete"))
                .listener("sellItem", () -> notify("Sale complete"));

        VellumApi.registerHud(id, context);
    }

    private static void notify(String message) {
        var player = Minecraft.getInstance().player;
        if (player != null) {
            player.sendSystemMessage(Component.literal(message));
        }
    }
}
```

Open the same document as a screen from your own input or command handler:

```java
import dev.vellum.runtime.VellumApi;
import dev.vellum.runtime.state.VellumContext;
import net.minecraft.resources.ResourceLocation;

public final class MainHudActions {
    private MainHudActions() {
    }

    public static void open(VellumContext context) {
        ResourceLocation id = ResourceLocation.fromNamespaceAndPath("vellum", "main_hud");
        VellumApi.openScreen(id, context);
    }
}
```

`VellumApi.load(id)` is also public when you only need the parsed `VellumDocument`.

## Direct Screen and Overlay Construction

Use the renderer types directly when you control registration and screen construction yourself.

```java
import dev.vellum.runtime.VellumApi;
import dev.vellum.runtime.ir.VellumDocument;
import dev.vellum.runtime.render.VellumHudOverlay;
import dev.vellum.runtime.render.VellumScreen;
import dev.vellum.runtime.state.VellumContext;
import net.fabricmc.fabric.api.client.rendering.v1.HudRenderCallback;
import net.minecraft.client.Minecraft;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;

public final class DirectVellumSetup {
    private static final ResourceLocation ID = ResourceLocation.fromNamespaceAndPath("vellum", "main_hud");

    private DirectVellumSetup() {
    }

    public static void register(VellumContext context) {
        HudRenderCallback.EVENT.register(new VellumHudOverlay(ID, context));
    }

    public static void open(VellumContext context) {
        VellumDocument document = VellumApi.load(ID);
        Minecraft.getInstance().setScreen(new VellumScreen(
                Component.literal(document.metadata().name()),
                document,
                context
        ));
    }
}
```

`VellumScreen` forwards left clicks to the renderer. `VellumHudOverlay` renders on the HUD layer, skips rendering while another screen is open, and maps GLFW mouse coordinates to GUI scale before handling clicks. The `ResourceLocation` constructor loads the IR on the first render, so it is safe to register from a client initializer.

`VellumApi.registerHud` is usually preferable: it de-duplicates registrations by `ResourceLocation` and constructs the lazy `VellumHudOverlay` for you.

Continue with [05 — Architecture and IR](./05-architecture-and-ir.md) for the internal pipeline.

---

Previous: [03 — Bedrock Integration](./03-bedrock-integration.md) · Next: [05 — Architecture and IR](./05-architecture-and-ir.md)
