package dev.vellum.runtime.render;

import dev.vellum.runtime.ir.LayoutBox;

public record Rect(int x, int y, int width, int height) {
    public Rect {
        width = Math.max(0, width);
        height = Math.max(0, height);
    }

    public int right() {
        return x + width;
    }

    public int bottom() {
        return y + height;
    }

    public boolean contains(int pointerX, int pointerY) {
        return pointerX >= x && pointerX < right() && pointerY >= y && pointerY < bottom();
    }

    public Rect inset(LayoutBox box) {
        int left = (int) Math.round(box.left());
        int top = (int) Math.round(box.top());
        int right = (int) Math.round(box.right());
        int bottom = (int) Math.round(box.bottom());
        return new Rect(x + left, y + top, width - left - right, height - top - bottom);
    }
}
