package dev.vellum.runtime.ir;

import com.google.gson.JsonElement;

import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

final class IrValues {
    private IrValues() {
    }

    static String text(String value, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        return value.strip();
    }

    static <T> List<T> list(Collection<? extends T> values) {
        if (values == null) {
            return List.of();
        }
        List<T> result = new ArrayList<>(values.size());
        for (T value : values) {
            if (value != null) {
                result.add(value);
            }
        }
        return List.copyOf(result);
    }

    static Map<String, JsonElement> properties(Map<String, JsonElement> values) {
        if (values == null) {
            return Map.of();
        }
        Map<String, JsonElement> result = new LinkedHashMap<>();
        values.forEach((key, value) -> {
            if (key != null && value != null && !value.isJsonNull()) {
                result.put(key, value);
            }
        });
        return Map.copyOf(result);
    }

    static Map<String, String> strings(Map<String, String> values) {
        if (values == null) {
            return Map.of();
        }
        Map<String, String> result = new LinkedHashMap<>();
        values.forEach((key, value) -> {
            if (key != null && value != null) {
                result.put(key, value);
            }
        });
        return Map.copyOf(result);
    }
}
