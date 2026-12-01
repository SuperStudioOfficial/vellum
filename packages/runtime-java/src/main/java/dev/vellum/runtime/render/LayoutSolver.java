package dev.vellum.runtime.render;

import com.google.gson.JsonElement;
import dev.vellum.runtime.ir.TextSegmentParser;
import dev.vellum.runtime.ir.VellumDocument;
import dev.vellum.runtime.ir.VellumNode;
import dev.vellum.runtime.state.ExpressionResolver;
import dev.vellum.runtime.state.VellumContext;
import net.minecraft.client.gui.Font;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public final class LayoutSolver {
    private final VellumDocument document;
    private final StyleResolver styles;
    private final ExpressionResolver resolver;
    private final Font font;

    public LayoutSolver(VellumDocument document, VellumContext context, Font font) {
        this.document = document;
        this.styles = new StyleResolver(document);
        this.resolver = new ExpressionResolver(context);
        this.font = font;
    }

    public ChildLayout solve(int width, int height) {
        ChildLayout root = solveNode(document.root(), new Rect(0, 0, width, height), true);
        return root == null ? new ChildLayout(document.root(), new Rect(0, 0, width, height), List.of()) : root;
    }

    private ChildLayout solveNode(VellumNode node, Rect available, boolean root) {
        Rect bounds = bounds(node, available, root);
        return solveAt(node, bounds);
    }

    private ChildLayout solveAt(VellumNode node, Rect bounds) {
        if (!node.visible() || !resolver.matches(node.conditions())) {
            return null;
        }
        Rect inner = bounds.inset(node.margin()).inset(node.padding());
        return new ChildLayout(node, bounds, layoutChildren(node, inner));
    }

    private List<ChildLayout> layoutChildren(VellumNode node, Rect inner) {
        return switch (node.kind()) {
            case "Row" -> layoutLinear(node, inner, true);
            case "Panel", "Column" -> layoutLinear(node, inner, false);
            case "VariantSet" -> layoutVariant(node, inner);
            default -> layoutStack(node, inner);
        };
    }

    private List<ChildLayout> layoutStack(VellumNode node, Rect inner) {
        List<ChildLayout> result = new ArrayList<>();
        for (VellumNode child : visibleChildren(node)) {
            ChildLayout layout = solveNode(child, inner, false);
            if (layout != null) {
                result.add(layout);
            }
        }
        return result;
    }

    private List<ChildLayout> layoutVariant(VellumNode node, Rect inner) {
        for (VellumNode child : visibleChildren(node)) {
            ChildLayout layout = solveAt(child, inner);
            if (layout != null) {
                return List.of(layout);
            }
        }
        return List.of();
    }

    private List<ChildLayout> layoutLinear(VellumNode parent, Rect inner, boolean horizontal) {
        Map<String, JsonElement> properties = styles.properties(parent);
        Alignment mainFallback = parent.justify().stretch() ? Alignment.STRETCH : Alignment.START;
        Alignment crossFallback = parent.align().stretch() ? Alignment.STRETCH : Alignment.START;
        Alignment main = Alignment.from(PropertyValues.string(properties, "justify", ""), mainFallback);
        Alignment cross = Alignment.from(PropertyValues.string(properties, "align", ""), crossFallback);
        int gap = (int) Math.round(PropertyValues.number(properties, "gap", parent.gap()));
        List<VellumNode> children = visibleChildren(parent);
        List<Size> sizes = new ArrayList<>(children.size());

        int totalMain = 0;
        int crossExtent = 0;
        for (VellumNode child : children) {
            Size size = measure(child);
            sizes.add(size);
            totalMain += horizontal ? size.width() : size.height();
            crossExtent = Math.max(crossExtent, horizontal ? size.height() : size.width());
        }
        if (children.size() > 1) {
            totalMain += gap * (children.size() - 1);
        }

        int mainSpan = horizontal ? inner.width() : inner.height();
        int crossSpan = horizontal ? inner.height() : inner.width();
        int extra = Math.max(0, mainSpan - totalMain);
        int mainStart = switch (main) {
            case CENTER -> extra / 2;
            case END -> extra;
            default -> 0;
        };
        int stretchEach = main == Alignment.STRETCH && !children.isEmpty() ? extra / children.size() : 0;
        int crossSize = cross == Alignment.STRETCH ? crossSpan : Math.min(crossSpan, crossExtent);
        int crossStart = switch (cross) {
            case CENTER -> (crossSpan - crossSize) / 2;
            case END -> crossSpan - crossSize;
            default -> 0;
        };
        int offset = (int) Math.round(horizontal ? parent.justify().offset() : parent.align().offset());

        List<ChildLayout> result = new ArrayList<>(children.size());
        int cursor = (horizontal ? inner.x() : inner.y()) + mainStart + offset;
        for (int index = 0; index < children.size(); index++) {
            Size size = sizes.get(index);
            int mainSize = (horizontal ? size.width() : size.height()) + stretchEach;
            int width = horizontal ? mainSize : crossSize;
            int height = horizontal ? crossSize : mainSize;
            int x = horizontal ? cursor : inner.x() + crossStart;
            int y = horizontal ? inner.y() + crossStart : cursor;
            ChildLayout layout = solveAt(children.get(index), new Rect(x, y, width, height));
            if (layout != null) {
                result.add(layout);
            }
            cursor += mainSize + gap;
        }
        return result;
    }

    private Rect bounds(VellumNode node, Rect available, boolean root) {
        Map<String, JsonElement> properties = styles.properties(node);
        Size intrinsic = measure(node);

        int width = PropertyValues.integer(properties, "width", -1);
        int height = PropertyValues.integer(properties, "height", -1);
        int[] declared = PropertyValues.integers(properties.get("size"), -1, -1);
        if (width < 0 && declared.length > 0) {
            width = declared[0];
        }
        if (height < 0 && declared.length > 1) {
            height = declared[1];
        }
        if (width < 0) {
            width = root || isContainer(node) ? available.width() : intrinsic.width();
        }
        if (height < 0) {
            height = root || isContainer(node) ? available.height() : intrinsic.height();
        }

        width = Math.min(width, available.width());
        height = Math.min(height, available.height());
        int x = available.x() + (int) Math.round((available.width() - width) * node.anchor().horizontalFactor());
        int y = available.y() + (int) Math.round((available.height() - height) * node.anchor().verticalFactor());
        return new Rect(x, y, width, height);
    }

    private Size measure(VellumNode node) {
        Map<String, JsonElement> properties = styles.properties(node);
        int width = PropertyValues.integer(properties, "width", -1);
        int height = PropertyValues.integer(properties, "height", -1);
        int[] declared = PropertyValues.integers(properties.get("size"), -1, -1);
        if (width < 0 && declared.length > 0) {
            width = declared[0];
        }
        if (height < 0 && declared.length > 1) {
            height = declared[1];
        }

        int measuredWidth = width < 0 ? 0 : width;
        int measuredHeight = height < 0 ? 0 : height;
        if (width < 0 || height < 0) {
            Size content = measureContent(node, properties);
            if (width < 0) {
                measuredWidth = content.width();
            }
            if (height < 0) {
                measuredHeight = content.height();
            }
        }
        return new Size(Math.max(0, measuredWidth), Math.max(0, measuredHeight));
    }

    private Size measureContent(VellumNode node, Map<String, JsonElement> properties) {
        return switch (node.kind()) {
            case "Text" -> textSize(properties.get("content"), PropertyValues.integer(properties, "maxLines", 1));
            case "Image" -> {
                int[] size = PropertyValues.integers(properties.get("size"), 16, 16);
                yield new Size(size.length > 0 ? size[0] : 16, size.length > 1 ? size[1] : 16);
            }
            case "Button" -> new Size(textWidth(properties.get("label")) + 24, Math.max(20, font.lineHeight + 8));
            case "Row" -> measureLinear(node, true);
            case "Column" -> measureLinear(node, false);
            default -> measureStack(node);
        };
    }

    private Size textSize(JsonElement content, int maxLines) {
        return new Size(textWidth(content), font.lineHeight * Math.max(1, maxLines));
    }

    private int textWidth(JsonElement content) {
        return font.width(resolver.render(TextSegmentParser.parse(content)));
    }

    private Size measureLinear(VellumNode node, boolean horizontal) {
        List<VellumNode> children = visibleChildren(node);
        int main = 0;
        int cross = 0;
        for (VellumNode child : children) {
            Size size = measure(child);
            main += horizontal ? size.width() : size.height();
            cross = Math.max(cross, horizontal ? size.height() : size.width());
        }
        if (children.size() > 1) {
            main += (int) Math.round(PropertyValues.number(styles.properties(node).get("gap"), node.gap())) * (children.size() - 1);
        }
        return horizontal ? new Size(main, cross) : new Size(cross, main);
    }

    private Size measureStack(VellumNode node) {
        int width = 0;
        int height = 0;
        for (VellumNode child : visibleChildren(node)) {
            Size size = measure(child);
            width = Math.max(width, size.width());
            height = Math.max(height, size.height());
        }
        return new Size(width, height);
    }

    private List<VellumNode> visibleChildren(VellumNode node) {
        List<VellumNode> result = new ArrayList<>();
        for (VellumNode child : node.children()) {
            if (child.visible() && resolver.matches(child.conditions())) {
                result.add(child);
            }
        }
        return result;
    }

    private boolean isContainer(VellumNode node) {
        return node.kind().equals("Panel") || node.kind().equals("Row") || node.kind().equals("Column") || node.kind().equals("VariantSet");
    }

    private record Size(int width, int height) {
    }
}
