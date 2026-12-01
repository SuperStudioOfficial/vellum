package dev.vellum.runtime.ir;

import com.google.gson.JsonElement;

import java.util.List;
import java.util.Map;

public record VellumNode(
        String id,
        String kind,
        VellumAnchor anchor,
        LayoutBox margin,
        LayoutBox padding,
        boolean visible,
        List<BindingExpr> conditions,
        double gap,
        VellumAlignment align,
        VellumAlignment justify,
        Map<String, JsonElement> props,
        List<VellumNode> children
) {
    public VellumNode {
        id = IrValues.text(id, "");
        kind = IrValues.text(kind, "Panel");
        anchor = anchor == null ? VellumAnchor.CENTER : anchor;
        margin = margin == null ? LayoutBox.ZERO : margin;
        padding = padding == null ? LayoutBox.ZERO : padding;
        conditions = IrValues.list(conditions);
        align = align == null ? VellumAlignment.DEFAULT : align;
        justify = justify == null ? VellumAlignment.DEFAULT : justify;
        props = IrValues.properties(props);
        children = IrValues.list(children);
    }

    public JsonElement property(String key) {
        return props.get(key);
    }
}
