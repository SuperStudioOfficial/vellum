package dev.vellum.runtime.ir;

import java.util.Map;

public record ClickAction(String kind, String name, Map<String, String> payload) {
    public ClickAction {
        kind = IrValues.text(kind, "EmitEvent");
        name = IrValues.text(name, "");
        payload = IrValues.strings(payload);
    }
}
