package dev.vellum.runtime.ir;

import com.google.gson.JsonElement;

import java.util.Map;

public final class ClickActionParser {
    private ClickActionParser() {
    }

    public static ClickAction parse(JsonElement element) {
        if (element == null || element.isJsonNull()) {
            return new ClickAction("EmitEvent", "", Map.of());
        }
        ClickAction action = IrSerialization.GSON.fromJson(element, ClickAction.class);
        return action == null ? new ClickAction("EmitEvent", "", Map.of()) : action;
    }
}
