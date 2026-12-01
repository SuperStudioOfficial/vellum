package dev.vellum.runtime.ir;

public sealed interface TextSegment permits TextSegment.Literal, TextSegment.Binding {
    record Literal(String value) implements TextSegment {
        public Literal {
            value = value == null ? "" : value;
        }
    }

    record Binding(BindingExpr expression) implements TextSegment {
        public Binding {
            if (expression == null) {
                throw new IrException("Binding segment requires an expression");
            }
        }
    }
}
