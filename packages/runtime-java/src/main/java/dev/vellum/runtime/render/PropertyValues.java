package dev.vellum.runtime.render;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

final class PropertyValues {
    private PropertyValues() {
    }

    static String string(Map<String, JsonElement> properties, String key, String fallback) {
        return string(properties.get(key), fallback);
    }

    static String string(JsonElement element, String fallback) {
        if (element == null || element.isJsonNull()) {
            return fallback;
        }
        String value = element.getAsString().strip();
        return value.isEmpty() ? fallback : value;
    }

    static int integer(Map<String, JsonElement> properties, String key, int fallback) {
        return (int) Math.round(number(properties.get(key), fallback));
    }

    static int integer(JsonElement element, int fallback) {
        return (int) Math.round(number(element, fallback));
    }

    static double number(Map<String, JsonElement> properties, String key, double fallback) {
        return number(properties.get(key), fallback);
    }

    static double number(JsonElement element, double fallback) {
        if (element == null || element.isJsonNull() || !element.isJsonPrimitive()) {
            return fallback;
        }
        try {
            return element.getAsDouble();
        } catch (NumberFormatException ignored) {
            return fallback;
        }
    }

    static boolean bool(Map<String, JsonElement> properties, String key, boolean fallback) {
        JsonElement element = properties.get(key);
        if (element == null || element.isJsonNull() || !element.isJsonPrimitive()) {
            return fallback;
        }
        return element.getAsBoolean();
    }

    static List<String> strings(JsonElement element) {
        List<String> values = new ArrayList<>();
        if (element == null || !element.isJsonArray()) {
            return values;
        }
        JsonArray array = element.getAsJsonArray();
        for (JsonElement item : array) {
            if (!item.isJsonNull()) {
                values.add(item.getAsString());
            }
        }
        return values;
    }

    static int[] integers(JsonElement element, int... fallback) {
        if (element == null || !element.isJsonArray()) {
            return fallback;
        }
        JsonArray array = element.getAsJsonArray();
        int[] values = new int[array.size()];
        for (int index = 0; index < array.size(); index++) {
            values[index] = integer(array.get(index), 0);
        }
        return values;
    }
}
