package dev.vellum.runtime.render;

import java.util.Locale;

public enum Alignment {
    START,
    CENTER,
    END,
    STRETCH;

    public static Alignment from(String value, Alignment fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        return switch (value.strip().toLowerCase(Locale.ROOT)) {
            case "start", "left", "top" -> START;
            case "center", "centre" -> CENTER;
            case "end", "right", "bottom" -> END;
            case "stretch" -> STRETCH;
            default -> fallback;
        };
    }
}
