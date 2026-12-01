package dev.vellum.runtime.ir;

public record VellumAlignment(double offset, boolean stretch) {
    public static final VellumAlignment DEFAULT = new VellumAlignment(0, false);
}
