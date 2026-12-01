package dev.vellum.runtime.state;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.List;
import java.util.Map;

final class ValuePath {
    private ValuePath() {
    }

    static Object resolve(Object root, List<String> segments) {
        Object current = root;
        for (String segment : segments) {
            if (current == null) {
                return null;
            }
            current = read(current, segment);
        }
        return current;
    }

    private static Object read(Object target, String key) {
        if (target instanceof Map<?, ?> map) {
            return map.get(key);
        }

        Method accessor = findMethod(target, key);
        if (accessor == null) {
            String capitalized = key.isEmpty() ? key : Character.toUpperCase(key.charAt(0)) + key.substring(1);
            accessor = findMethod(target, "get" + capitalized);
        }
        if (accessor == null) {
            accessor = findMethod(target, "is" + capitalizedKey(key));
        }
        if (accessor != null) {
            return invoke(accessor, target);
        }

        Field field = findField(target, key);
        if (field != null) {
            try {
                field.setAccessible(true);
                return field.get(target);
            } catch (ReflectiveOperationException | RuntimeException ignored) {
                return null;
            }
        }
        return null;
    }

    private static Method findMethod(Object target, String name) {
        if (name.isEmpty()) {
            return null;
        }
        for (Class<?> type = target.getClass(); type != null; type = type.getSuperclass()) {
            try {
                Method method = type.getDeclaredMethod(name);
                if (method.getParameterCount() == 0) {
                    return method;
                }
            } catch (NoSuchMethodException ignored) {
                continue;
            }
        }
        return null;
    }

    private static Field findField(Object target, String name) {
        if (name.isEmpty()) {
            return null;
        }
        for (Class<?> type = target.getClass(); type != null; type = type.getSuperclass()) {
            try {
                return type.getDeclaredField(name);
            } catch (NoSuchFieldException ignored) {
                continue;
            }
        }
        return null;
    }

    private static Object invoke(Method method, Object target) {
        try {
            method.setAccessible(true);
            return method.invoke(target);
        } catch (ReflectiveOperationException | RuntimeException ignored) {
            return null;
        }
    }

    private static String capitalizedKey(String key) {
        if (key.isEmpty()) {
            return key;
        }
        return Character.toUpperCase(key.charAt(0)) + key.substring(1);
    }
}
