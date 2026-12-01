package dev.vellum.runtime.ir;

public record LayoutBox(double top, double right, double bottom, double left) {
    public static final LayoutBox ZERO = new LayoutBox(0, 0, 0, 0);
}
