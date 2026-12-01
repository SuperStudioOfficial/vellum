package dev.vellum.runtime.ir;

import com.google.gson.JsonElement;

import java.util.Map;

public record StyleDeclaration(String name, Map<String, JsonElement> properties) {
    public StyleDeclaration {
        name = IrValues.text(name, "");
        properties = IrValues.properties(properties);
    }
}
