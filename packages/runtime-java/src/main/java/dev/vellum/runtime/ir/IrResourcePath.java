package dev.vellum.runtime.ir;

import net.minecraft.resources.ResourceLocation;

import java.util.LinkedHashSet;
import java.util.List;

public final class IrResourcePath {
    private static final String SUFFIX = ".vlm.ir.json";

    private IrResourcePath() {
    }

    public static List<ResourceLocation> candidates(ResourceLocation id) {
        String namespace = id.getNamespace();
        String path = id.getPath().replace('\\', '/');
        String[] segments = path.split("/", -1);
        if (segments.length >= 3 && "assets".equals(segments[0])) {
            namespace = segments[1];
            path = String.join("/", java.util.Arrays.copyOfRange(segments, 2, segments.length));
        }

        path = path.startsWith("/") ? path.substring(1) : path;
        if (path.endsWith(SUFFIX)) {
            path = path.substring(0, path.length() - SUFFIX.length());
        }

        LinkedHashSet<String> paths = new LinkedHashSet<>();
        if (path.startsWith("ui/")) {
            String document = path.substring(3);
            paths.add("ui/" + document + SUFFIX);
            paths.add(document + SUFFIX);
        } else {
            paths.add("ui/" + path + SUFFIX);
            paths.add(path + SUFFIX);
            int marker = path.indexOf("/ui/");
            if (marker >= 0) {
                paths.add(path.substring(marker + 4) + SUFFIX);
            }
        }

        String targetNamespace = namespace;
        return paths.stream().map(candidate -> ResourceLocation.fromNamespaceAndPath(targetNamespace, candidate)).toList();
    }
}
