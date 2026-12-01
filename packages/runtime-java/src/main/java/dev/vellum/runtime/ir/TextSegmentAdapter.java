package dev.vellum.runtime.ir;

import com.google.gson.JsonDeserializationContext;
import com.google.gson.JsonDeserializer;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParseException;

import java.lang.reflect.Type;

final class TextSegmentAdapter implements JsonDeserializer<TextSegment> {
    @Override
    public TextSegment deserialize(JsonElement json, Type type, JsonDeserializationContext context) {
        JsonObject object = json.getAsJsonObject();
        String kind = object.has("kind") && !object.get("kind").isJsonNull()
                ? object.get("kind").getAsString()
                : "";
        return switch (kind) {
            case "Literal" -> new TextSegment.Literal(
                    object.has("value") && !object.get("value").isJsonNull()
                            ? object.get("value").getAsString()
                            : ""
            );
            case "Binding" -> new TextSegment.Binding(
                    context.deserialize(object.get("expression"), BindingExpr.class)
            );
            default -> throw new JsonParseException("Unsupported text segment kind: " + kind);
        };
    }
}
