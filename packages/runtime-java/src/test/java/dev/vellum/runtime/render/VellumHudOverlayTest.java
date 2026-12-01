package dev.vellum.runtime.render;

import dev.vellum.runtime.state.VellumContext;
import net.minecraft.resources.ResourceLocation;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class VellumHudOverlayTest {
    @Test
    void defersResourceLoadingUntilRender() {
        ResourceLocation id = ResourceLocation.fromNamespaceAndPath("vellum", "main_hud");

        assertDoesNotThrow(() -> new VellumHudOverlay(id, new VellumContext()));
    }
}
