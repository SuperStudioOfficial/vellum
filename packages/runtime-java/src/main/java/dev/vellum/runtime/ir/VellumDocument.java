package dev.vellum.runtime.ir;

import java.util.List;
import java.util.Objects;

public record VellumDocument(
        String format,
        int version,
        String namespace,
        String sourceFile,
        DocumentMetadata metadata,
        List<StyleDeclaration> styles,
        List<StateBinding> stateBindings,
        VellumNode root
) {
    public static final String FORMAT = "vellum.ir";

    public VellumDocument {
        format = IrValues.text(format, FORMAT);
        if (!FORMAT.equals(format)) {
            throw new IrException("Unsupported IR format: " + format);
        }
        if (version != 1) {
            throw new IrException("Unsupported IR version: " + version);
        }
        namespace = IrValues.text(namespace, "vellum");
        sourceFile = IrValues.text(sourceFile, "document");
        metadata = metadata == null ? DocumentMetadata.EMPTY : metadata;
        styles = IrValues.list(styles);
        stateBindings = IrValues.list(stateBindings);
        root = Objects.requireNonNull(root, "root");
    }
}
