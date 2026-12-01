package dev.vellum.runtime.render;

import com.google.gson.JsonElement;
import dev.vellum.runtime.ir.StyleDeclaration;
import dev.vellum.runtime.ir.VellumDocument;
import dev.vellum.runtime.ir.VellumNode;

import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class StyleResolver {
    private final Map<String, Map<String, JsonElement>> styles = new HashMap<>();

    public StyleResolver(VellumDocument document) {
        for (StyleDeclaration style : document.styles()) {
            styles.put(style.name(), style.properties());
        }
    }

    public Map<String, JsonElement> properties(VellumNode node) {
        Map<String, JsonElement> result = new LinkedHashMap<>();
        List<String> names = PropertyValues.strings(node.property("styleNames"));
        for (String name : names) {
            Map<String, JsonElement> style = styles.get(name);
            if (style != null) {
                result.putAll(style);
            }
        }
        result.putAll(node.props());
        return result;
    }
}
