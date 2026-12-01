package dev.vellum.runtime.ir;

import java.util.Locale;

public record VellumAnchor(double x, double y, String horizontal, String vertical) {
    public static final VellumAnchor CENTER = new VellumAnchor(0.5, 0.5, "center", "center");

    public VellumAnchor {
        horizontal = IrValues.text(horizontal, "center").toLowerCase(Locale.ROOT);
        vertical = IrValues.text(vertical, "center").toLowerCase(Locale.ROOT);
    }

    public double horizontalFactor() {
        return switch (horizontal) {
            case "left", "start" -> 0.0;
            case "right", "end" -> 1.0;
            default -> x;
        };
    }

    public double verticalFactor() {
        return switch (vertical) {
            case "top", "start" -> 0.0;
            case "bottom", "end" -> 1.0;
            default -> y;
        };
    }
}
