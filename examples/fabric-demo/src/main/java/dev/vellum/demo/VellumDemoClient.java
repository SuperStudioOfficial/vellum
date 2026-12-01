package dev.vellum.demo;

import dev.vellum.runtime.VellumApi;
import dev.vellum.runtime.state.VellumContext;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.fabric.api.client.keybinding.v1.KeyBindingHelper;
import net.minecraft.client.KeyMapping;
import net.minecraft.client.Minecraft;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import org.lwjgl.glfw.GLFW;

import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

public final class VellumDemoClient implements ClientModInitializer {
    private static final ResourceLocation HUD_ID = ResourceLocation.fromNamespaceAndPath("vellum", "main_hud");
    private static final KeyMapping OPEN_SCREEN = new KeyMapping(
            "key.vellum-demo.open",
            GLFW.GLFW_KEY_V,
            "category.vellum-demo"
    );

    @Override
    public void onInitializeClient() {
        AtomicInteger hp = new AtomicInteger(20);
        VellumContext context = new VellumContext()
                .variable("player", () -> Map.of("hp", hp.get(), "maxHp", 20))
                .listener("buyItem", () -> {
                    hp.updateAndGet(value -> Math.max(0, value - 1));
                    notify("Bought one item");
                })
                .listener("sellItem", () -> {
                    hp.updateAndGet(value -> Math.min(20, value + 1));
                    notify("Sold one item");
                });

        VellumApi.registerHud(HUD_ID, context);
        KeyBindingHelper.registerKeyBinding(OPEN_SCREEN);
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            while (OPEN_SCREEN.consumeClick()) {
                VellumApi.openScreen(HUD_ID, context);
            }
        });
    }

    private static void notify(String message) {
        var player = Minecraft.getInstance().player;
        if (player != null) {
            player.sendSystemMessage(Component.literal(message));
        }
    }
}
