package dev.vellum.runtime.render;

import dev.vellum.runtime.ir.VellumNode;

import java.util.List;

public record ChildLayout(VellumNode node, Rect rect, List<ChildLayout> children) {
    public ChildLayout {
        children = List.copyOf(children);
    }
}
