package dev.vellum.runtime.render;

import com.mojang.blaze3d.platform.Window;
import dev.vellum.runtime.ir.IrLoader;
import dev.vellum.runtime.ir.VellumDocument;
import dev.vellum.runtime.state.VellumContext;
import net.fabricmc.fabric.api.client.rendering.v1.HudRenderCallback;
import net.minecraft.client.DeltaTracker;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.resources.ResourceLocation;
import org.lwjgl.glfw.GLFW;

import java.util.Objects;
import java.util.function.Supplier;

public final class VellumHudOverlay implements HudRenderCallback {
    private final Supplier<VellumDocument> document;
    private final VellumContext context;
    private VellumRenderer renderer;
    private boolean previousPress;

    public VellumHudOverlay(VellumDocument document, VellumContext context) {
        this(() -> Objects.requireNonNull(document, "document"), context);
    }

    public VellumHudOverlay(ResourceLocation id, VellumContext context) {
        this(() -> IrLoader.load(Objects.requireNonNull(id, "id")), context);
    }

    private VellumHudOverlay(Supplier<VellumDocument> document, VellumContext context) {
        this.document = document;
        this.context = Objects.requireNonNull(context, "context");
    }

    @Override
    public void onHudRender(GuiGraphics graphics, DeltaTracker deltaTracker) {
        Minecraft client = Minecraft.getInstance();
        boolean pressed = leftButtonPressed(client.getWindow());
        if (client.screen != null) {
            previousPress = pressed;
            return;
        }

        int mouseX = scaledMouseX(client, graphics.guiWidth());
        int mouseY = scaledMouseY(client, graphics.guiHeight());
        VellumRenderer activeRenderer = renderer();
        activeRenderer.render(graphics, graphics.guiWidth(), graphics.guiHeight(), mouseX, mouseY);
        if (pressed && !previousPress) {
            activeRenderer.click(mouseX, mouseY);
        }
        previousPress = pressed;
    }

    private VellumRenderer renderer() {
        if (renderer == null) {
            renderer = new VellumRenderer(document.get(), context);
        }
        return renderer;
    }

    private static int scaledMouseX(Minecraft client, int guiWidth) {
        double scale = client.getWindow().getScreenWidth() / (double) Math.max(1, guiWidth);
        return (int) (client.mouseHandler.xpos() / scale);
    }

    private static int scaledMouseY(Minecraft client, int guiHeight) {
        double scale = client.getWindow().getScreenHeight() / (double) Math.max(1, guiHeight);
        return (int) (client.mouseHandler.ypos() / scale);
    }

    private static boolean leftButtonPressed(Window window) {
        return GLFW.glfwGetMouseButton(window.getWindow(), GLFW.GLFW_MOUSE_BUTTON_LEFT) == GLFW.GLFW_PRESS;
    }
}
