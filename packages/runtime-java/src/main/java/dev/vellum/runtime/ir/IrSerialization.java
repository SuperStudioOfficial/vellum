package dev.vellum.runtime.ir;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonDeserializationContext;
import com.google.gson.JsonDeserializer;
import com.google.gson.JsonElement;
import com.google.gson.JsonParseException;
import com.google.gson.JsonPrimitive;

import java.lang.reflect.Type;

final class IrSerialization {
    static final Gson GSON = new GsonBuilder()
            .registerTypeAdapter(BindingExpr.class, new BindingExprAdapter())
            .registerTypeAdapter(TextSegment.class, new TextSegmentAdapter())
            .create();

    private IrSerialization() {
    }

    private static final class BindingExprAdapter implements JsonDeserializer<BindingExpr> {
        @Override
        public BindingExpr deserialize(JsonElement json, Type type, JsonDeserializationContext context) {
            if (json instanceof JsonPrimitive primitive && primitive.isString()) {
                return BindingExpr.of(primitive.getAsString());
            }
            if (json.isJsonObject() && json.getAsJsonObject().has("expression")) {
                return BindingExpr.of(json.getAsJsonObject().get("expression").getAsString());
            }
            throw new JsonParseException("Binding expression must be a string");
        }
    }
}
