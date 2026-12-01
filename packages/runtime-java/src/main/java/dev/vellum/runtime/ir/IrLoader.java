package dev.vellum.runtime.ir;

import com.google.gson.JsonParseException;
import net.minecraft.client.Minecraft;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.packs.resources.Resource;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.Reader;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;

public final class IrLoader {
    private IrLoader() {
    }

    public static VellumDocument parse(String json) {
        return parse(new StringReader(json));
    }

    public static VellumDocument parse(Reader reader) {
        try {
            VellumDocument document = IrSerialization.GSON.fromJson(reader, VellumDocument.class);
            if (document == null) {
                throw new IrException("IR document is empty");
            }
            return document;
        } catch (IrException exception) {
            throw exception;
        } catch (JsonParseException exception) {
            throw new IrException("Failed to parse IR document", exception);
        } catch (RuntimeException exception) {
            Throwable cause = exception.getCause();
            if (cause instanceof IrException irException) {
                throw irException;
            }
            throw new IrException("Failed to parse IR document", exception);
        }
    }

    public static VellumDocument load(ResourceLocation id) {
        for (ResourceLocation candidate : IrResourcePath.candidates(id)) {
            try {
                Resource resource = Minecraft.getInstance().getResourceManager().getResource(candidate).orElse(null);
                if (resource == null) {
                    continue;
                }
                try (InputStream stream = resource.open()) {
                    return parse(new InputStreamReader(stream, StandardCharsets.UTF_8));
                }
            } catch (IOException ignored) {
                continue;
            }
        }
        throw new IrException("IR document not found: " + id);
    }
}
