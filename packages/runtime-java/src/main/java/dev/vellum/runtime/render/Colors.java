package dev.vellum.runtime.render;

import com.google.gson.JsonElement;

public final class Colors {
    public static final int TRANSPARENT = 0x00000000;
    public static final int PANEL = TRANSPARENT;
    public static final int BORDER = 0xFF555555;
    public static final int BUTTON = 0xFF303030;
    public static final int BUTTON_HOVER = 0xFF505050;
    public static final int TEXT = 0xFFFFFFFF;

    private Colors() {
    }

    public static int parse(JsonElement element, int fallback) {
        if (element == null || element.isJsonNull()) {
            return fallback;
        }
        return parse(element.getAsString(), fallback);
    }

    public static int parse(String value, int fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        String text = value.strip();
        if (text.startsWith("#")) {
            text = text.substring(1);
        }
        try {
            if (text.length() == 3) {
                int red = Integer.parseInt(text.substring(0, 1) + text.substring(0, 1), 16);
                int green = Integer.parseInt(text.substring(1, 2) + text.substring(1, 2), 16);
                int blue = Integer.parseInt(text.substring(2, 3) + text.substring(2, 3), 16);
                return 0xFF000000 | red << 16 | green << 8 | blue;
            }
            if (text.length() == 6) {
                return 0xFF000000 | Integer.parseInt(text, 16);
            }
            if (text.length() == 8) {
                return (int) Long.parseLong(text, 16);
            }
        } catch (NumberFormatException ignored) {
            return fallback;
        }
        return fallback;
    }
}
