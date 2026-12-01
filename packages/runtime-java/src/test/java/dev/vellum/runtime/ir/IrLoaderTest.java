package dev.vellum.runtime.ir;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;

class IrLoaderTest {
    @Test
    void parsesUniversalIrDocument() {
        String json = """
                {
                  "format": "vellum.ir",
                  "version": 1,
                  "namespace": "vellum",
                  "sourceFile": "main_hud",
                  "metadata": {"name": "Main HUD", "version": "1.0.0"},
                  "styles": [{"name": "Card", "properties": {"padding": [4, 8]}}],
                  "stateBindings": [{"name": "player", "expression": "player.hp", "nodeIds": ["text-1"]}],
                  "root": {
                    "id": "panel-1",
                    "kind": "Panel",
                    "anchor": {"x": 0, "y": 0, "horizontal": "left", "vertical": "top"},
                    "margin": {"top": 0, "right": 0, "bottom": 0, "left": 0},
                    "padding": {"top": 4, "right": 8, "bottom": 4, "left": 8},
                    "visible": true,
                    "conditions": [],
                    "gap": 4,
                    "align": {"offset": 0, "stretch": false},
                    "justify": {"offset": 0, "stretch": false},
                    "props": {"styleNames": ["Card"], "backgroundColor": "#101010"},
                    "children": [
                      {
                        "id": "text-1",
                        "kind": "Text",
                        "anchor": {"x": 0.5, "y": 0.5, "horizontal": "center", "vertical": "center"},
                        "margin": {"top": 0, "right": 0, "bottom": 0, "left": 0},
                        "padding": {"top": 0, "right": 0, "bottom": 0, "left": 0},
                        "visible": true,
                        "conditions": ["player.hp > 0"],
                        "gap": 0,
                        "align": {"offset": 0, "stretch": false},
                        "justify": {"offset": 0, "stretch": false},
                        "props": {
                          "content": [
                            {"kind": "Literal", "value": "HP: "},
                            {"kind": "Binding", "expression": "player.hp"}
                          ],
                          "color": "#FF5555",
                          "shadow": true
                        },
                        "children": []
                      }
                    ]
                  }
                }
                """;

        VellumDocument document = IrLoader.parse(json);

        assertEquals("vellum.ir", document.format());
        assertEquals(1, document.version());
        assertEquals("vellum", document.namespace());
        assertEquals("Main HUD", document.metadata().name());
        assertEquals(1, document.styles().size());
        assertEquals(1, document.stateBindings().size());
        assertEquals("player.hp", document.stateBindings().get(0).expression().source());
        assertEquals("panel-1", document.root().id());
        assertEquals(8, document.root().padding().right());
        assertEquals(1, document.root().children().size());

        VellumNode text = document.root().children().get(0);
        assertEquals("player.hp > 0", text.conditions().get(0).source());
        assertTrue(text.property("shadow").getAsBoolean());

        var segments = TextSegmentParser.parse(text.property("content"));
        assertEquals(2, segments.size());
        assertInstanceOf(TextSegment.Literal.class, segments.get(0));
        assertInstanceOf(TextSegment.Binding.class, segments.get(1));
    }

    @Test
    void rejectsUnsupportedVersion() {
        String json = """
                {"format":"vellum.ir","version":2,"namespace":"vellum","sourceFile":"x","root":{}}
                """;

        try {
            IrLoader.parse(json);
        } catch (IrException exception) {
            assertTrue(exception.getMessage().contains("version"));
            return;
        }
        throw new AssertionError("Expected unsupported version to fail");
    }
}
