package dev.vellum.runtime.render;

import com.google.gson.JsonElement;
import dev.vellum.runtime.ir.ClickAction;
import dev.vellum.runtime.ir.ClickActionParser;
import dev.vellum.runtime.ir.TextSegmentParser;
import dev.vellum.runtime.ir.VellumDocument;
import dev.vellum.runtime.state.ExpressionResolver;
import dev.vellum.runtime.state.VellumContext;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.Font;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.resources.ResourceLocation;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public final class VellumRenderer {
    private final VellumDocument document;
    private final VellumContext context;
    private final ExpressionResolver resolver;
    private final StyleResolver styles;
    private final LayoutSolver layout;
    private final Font font;
    private final List<ButtonRegion> buttons = new ArrayList<>();

    public VellumRenderer(VellumDocument document, VellumContext context) {
        this(document, context, Minecraft.getInstance().font);
    }

    public VellumRenderer(VellumDocument document, VellumContext context, Font font) {
        this.document = document;
        this.context = context;
        this.resolver = new ExpressionResolver(context);
        this.styles = new StyleResolver(document);
        this.layout = new LayoutSolver(document, context, font);
        this.font = font;
    }

    public void render(GuiGraphics graphics, int width, int height, int mouseX, int mouseY) {
        buttons.clear();
        draw(graphics, layout.solve(width, height), mouseX, mouseY);
    }

    public boolean click(int mouseX, int mouseY) {
        for (int index = buttons.size() - 1; index >= 0; index--) {
            ButtonRegion region = buttons.get(index);
            if (region.rect().contains(mouseX, mouseY)) {
                String action = ExpressionResolver.actionName(region.action().name());
                if (!action.isBlank()) {
                    context.emit(action);
                }
                return true;
            }
        }
        return false;
    }

    private void draw(GuiGraphics graphics, ChildLayout child, int mouseX, int mouseY) {
        Rect rect = child.rect();
        Map<String, JsonElement> properties = styles.properties(child.node());

        switch (child.node().kind()) {
            case "Panel" -> drawPanel(graphics, rect, properties);
            case "Text" -> drawText(graphics, rect, properties);
            case "Image" -> drawImage(graphics, rect, properties);
            case "Button" -> drawButton(graphics, rect, properties, mouseX, mouseY);
            default -> {
            }
        }

        for (ChildLayout descendant : child.children()) {
            draw(graphics, descendant, mouseX, mouseY);
        }
    }

    private void drawBorder(GuiGraphics graphics, Rect rect, int color) {
        graphics.fill(rect.x(), rect.y(), rect.right(), rect.y() + 1, color);
        graphics.fill(rect.x(), rect.bottom() - 1, rect.right(), rect.bottom(), color);
        graphics.fill(rect.x(), rect.y(), rect.x() + 1, rect.bottom(), color);
        graphics.fill(rect.right() - 1, rect.y(), rect.right(), rect.bottom(), color);
    }

    private void drawPanel(GuiGraphics graphics, Rect rect, Map<String, JsonElement> properties) {
        int color = Colors.parse(properties.get("backgroundColor"), Colors.PANEL);
        if (color != Colors.TRANSPARENT) {
            graphics.fill(rect.x(), rect.y(), rect.right(), rect.bottom(), color);
        }
        int border = Colors.parse(properties.get("borderColor"), Colors.TRANSPARENT);
        if (border != Colors.TRANSPARENT) {
            drawBorder(graphics, rect, border);
        }
    }

    private void drawText(GuiGraphics graphics, Rect rect, Map<String, JsonElement> properties) {
        String text = resolver.render(TextSegmentParser.parse(properties.get("content")));
        int color = Colors.parse(properties.get("color"), Colors.TEXT);
        boolean shadow = PropertyValues.bool(properties, "shadow", false);
        graphics.drawString(font, text, rect.x(), rect.y(), color, shadow);
    }

    private void drawImage(GuiGraphics graphics, Rect rect, Map<String, JsonElement> properties) {
        String source = resolver.render(TextSegmentParser.parse(properties.get("source")));
        if (source.isBlank()) {
            return;
        }
        try {
            ResourceLocation texture = ResourceLocation.parse(source);
            graphics.blit(texture, rect.x(), rect.y(), 0, 0, rect.width(), rect.height());
        } catch (IllegalArgumentException ignored) {
            return;
        }
    }

    private void drawButton(GuiGraphics graphics, Rect rect, Map<String, JsonElement> properties, int mouseX, int mouseY) {
        boolean hovered = rect.contains(mouseX, mouseY);
        int color = Colors.parse(
                properties.get(hovered ? "hoverColor" : "backgroundColor"),
                hovered ? Colors.BUTTON_HOVER : Colors.BUTTON
        );
        graphics.fill(rect.x(), rect.y(), rect.right(), rect.bottom(), color);
        drawBorder(graphics, rect, Colors.BORDER);

        String label = resolver.render(TextSegmentParser.parse(properties.get("label")));
        int textColor = Colors.parse(properties.get("textColor"), Colors.TEXT);
        int labelX = rect.x() + Math.max(0, (rect.width() - font.width(label)) / 2);
        int labelY = rect.y() + Math.max(0, (rect.height() - font.lineHeight) / 2);
        graphics.drawString(font, label, labelX, labelY, textColor, false);

        ClickAction action = ClickActionParser.parse(properties.get("onClick"));
        buttons.add(new ButtonRegion(rect, action));
    }

    private record ButtonRegion(Rect rect, ClickAction action) {
    }
}
