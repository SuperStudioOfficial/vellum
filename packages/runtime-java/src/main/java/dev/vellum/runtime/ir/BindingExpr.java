package dev.vellum.runtime.ir;

public record BindingExpr(String source) {
    public BindingExpr {
        source = IrValues.text(source, "");
        if (source.isEmpty()) {
            throw new IrException("Binding expression cannot be empty");
        }
    }

    public static BindingExpr of(String source) {
        return new BindingExpr(source);
    }

    @Override
    public String toString() {
        return source;
    }
}
