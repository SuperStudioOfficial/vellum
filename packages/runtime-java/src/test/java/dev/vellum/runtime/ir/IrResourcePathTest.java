package dev.vellum.runtime.ir;

import net.minecraft.resources.ResourceLocation;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class IrResourcePathTest {
    @Test
    void resolvesUiDirectoryBeforeLegacyDirectory() {
        List<ResourceLocation> candidates = IrResourcePath.candidates(ResourceLocation.parse("vellum:main_hud"));
        assertEquals(2, candidates.size());
        assertEquals("vellum", candidates.get(0).getNamespace());
        assertEquals("ui/main_hud.vlm.ir.json", candidates.get(0).getPath());
        assertEquals("main_hud.vlm.ir.json", candidates.get(1).getPath());
    }

    @Test
    void normalizesQualifiedDocumentPaths() {
        List<ResourceLocation> candidates = IrResourcePath.candidates(
                ResourceLocation.parse("vellum:main_hud.vlm.ir.json")
        );
        assertEquals("ui/main_hud.vlm.ir.json", candidates.get(0).getPath());
    }

    @Test
    void normalizesAssetPaths() {
        List<ResourceLocation> candidates = IrResourcePath.candidates(
                ResourceLocation.parse("minecraft:assets/custom/ui/hud.vlm.ir.json")
        );
        assertEquals("custom", candidates.get(0).getNamespace());
        assertEquals("ui/hud.vlm.ir.json", candidates.get(0).getPath());
        assertTrue(candidates.stream().anyMatch(path -> path.getPath().equals("hud.vlm.ir.json")));
    }
}
