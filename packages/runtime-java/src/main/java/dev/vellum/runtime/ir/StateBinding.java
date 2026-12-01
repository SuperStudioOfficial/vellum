package dev.vellum.runtime.ir;

import java.util.List;

public record StateBinding(String name, BindingExpr expression, List<String> nodeIds) {
    public StateBinding {
        name = IrValues.text(name, "");
        nodeIds = IrValues.list(nodeIds);
        if (expression == null) {
            throw new IrException("State binding requires an expression");
        }
    }
}
