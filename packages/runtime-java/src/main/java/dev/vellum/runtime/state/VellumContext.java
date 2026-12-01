package dev.vellum.runtime.state;

import dev.vellum.runtime.ir.BindingExpr;

import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Supplier;

public final class VellumContext {
    private final Map<String, Supplier<Object>> variables = new LinkedHashMap<>();
    private final Map<String, Runnable> listeners = new LinkedHashMap<>();
    private final ExpressionResolver resolver = new ExpressionResolver(this);

    public VellumContext variable(String name, Supplier<Object> supplier) {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(supplier, "supplier");
        String key = name.strip();
        if (key.isEmpty()) {
            throw new IllegalArgumentException("Variable name cannot be empty");
        }
        synchronized (variables) {
            variables.put(key, supplier);
        }
        return this;
    }

    public VellumContext listener(String action, Runnable listener) {
        Objects.requireNonNull(action, "action");
        Objects.requireNonNull(listener, "listener");
        String key = action.strip();
        if (key.isEmpty()) {
            throw new IllegalArgumentException("Action name cannot be empty");
        }
        synchronized (listeners) {
            listeners.put(key, listener);
        }
        return this;
    }

    public Object value(String path) {
        if (path == null || path.isBlank()) {
            return null;
        }
        String normalized = path.strip();
        Supplier<Object> exact = supplier(normalized);
        if (exact != null) {
            return exact.get();
        }

        String[] parts = normalized.split("\\.");
        List<String> segments = Arrays.asList(parts);
        for (int length = parts.length - 1; length > 0; length--) {
            Supplier<Object> supplier = supplier(String.join(".", Arrays.copyOf(parts, length)));
            if (supplier != null) {
                return ValuePath.resolve(supplier.get(), segments.subList(length, segments.size()));
            }
        }
        return null;
    }

    public Object evaluate(BindingExpr expression) {
        return resolver.evaluate(expression);
    }

    public void emit(String action) {
        Runnable listener;
        synchronized (listeners) {
            listener = listeners.get(action);
        }
        if (listener != null) {
            listener.run();
        }
    }

    private Supplier<Object> supplier(String key) {
        synchronized (variables) {
            return variables.get(key);
        }
    }
}
