package dev.vellum.runtime.ir;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonParseException;

import java.util.ArrayList;
import java.util.List;

public final class TextSegmentParser {
    private TextSegmentParser() {
    }

    public static List<TextSegment> parse(JsonElement element) {
        if (element == null || element.isJsonNull()) {
            return List.of();
        }
        if (!element.isJsonArray()) {
            throw new IrException("Text content must be an array");
        }
        JsonArray array = element.getAsJsonArray();
        List<TextSegment> segments = new ArrayList<>(array.size());
        for (JsonElement item : array) {
            try {
                segments.add(IrSerialization.GSON.fromJson(item, TextSegment.class));
            } catch (JsonParseException exception) {
                throw new IrException("Failed to parse text segment", exception);
            }
        }
        return List.copyOf(segments);
    }
}
