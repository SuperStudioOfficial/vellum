package dev.vellum.runtime;

import dev.vellum.runtime.ir.IrLoader;
import dev.vellum.runtime.ir.VellumDocument;
import dev.vellum.runtime.render.VellumHudOverlay;
import dev.vellum.runtime.render.VellumScreen;
import dev.vellum.runtime.state.VellumContext;
import net.fabricmc.fabric.api.client.rendering.v1.HudRenderCallback;
import net.minecraft.client.Minecraft;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;

import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

public final class VellumApi {
    private static final Set<ResourceLocation> HUD_DOCUMENTS = new HashSet<>();

    private VellumApi() {
    }

    public static VellumDocument load(ResourceLocation id) {
        return IrLoader.load(Objects.requireNonNull(id, "id"));
    }

    public static void openScreen(ResourceLocation id, VellumContext context) {
        VellumDocument document = load(id);
        Component title = Component.literal(document.metadata().name());
        Minecraft.getInstance().setScreen(new VellumScreen(title, document, Objects.requireNonNull(context, "context")));
    }

    public static void registerHud(ResourceLocation id, VellumContext context) {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(context, "context");
        if (HUD_DOCUMENTS.contains(id)) {
            return;
        }
        HudRenderCallback.EVENT.register(new VellumHudOverlay(load(id), context));
        HUD_DOCUMENTS.add(id);
    }
}
