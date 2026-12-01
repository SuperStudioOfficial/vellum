package dev.vellum.runtime.render;

import dev.vellum.runtime.ir.VellumDocument;
import dev.vellum.runtime.state.VellumContext;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.network.chat.Component;

public final class VellumScreen extends Screen {
    private final VellumRenderer renderer;

    public VellumScreen(Component title, VellumDocument document, VellumContext context) {
        super(title);
        this.renderer = new VellumRenderer(document, context);
    }

    @Override
    public void renderBackground(GuiGraphics graphics, int mouseX, int mouseY, float delta) {
    }

    @Override
    public void render(GuiGraphics graphics, int mouseX, int mouseY, float delta) {
        super.render(graphics, mouseX, mouseY, delta);
        renderer.render(graphics, this.width, this.height, mouseX, mouseY);
    }

    @Override
    public boolean mouseClicked(double mouseX, double mouseY, int button) {
        if (button == 0 && renderer.click((int) mouseX, (int) mouseY)) {
            return true;
        }
        return super.mouseClicked(mouseX, mouseY, button);
    }
}
