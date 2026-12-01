package dev.vellum.runtime.ir;

public record DocumentMetadata(String name, String version, String description, String author) {
    public static final DocumentMetadata EMPTY = new DocumentMetadata("Vellum", "1.0.0", null, null);

    public DocumentMetadata {
        name = IrValues.text(name, "Vellum");
        version = IrValues.text(version, "1.0.0");
    }
}
