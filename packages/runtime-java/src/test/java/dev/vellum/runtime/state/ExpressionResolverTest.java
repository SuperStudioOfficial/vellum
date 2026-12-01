package dev.vellum.runtime.state;

import dev.vellum.runtime.ir.BindingExpr;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ExpressionResolverTest {
    @Test
    void interpolatesReactiveVariables() {
        int[] health = {10};
        VellumContext context = new VellumContext().variable("player.hp", () -> health[0]);
        ExpressionResolver resolver = new ExpressionResolver(context);

        assertEquals("HP: 10", resolver.interpolate("HP: ${player.hp}"));
        health[0] = 4;
        assertEquals("HP: 4", resolver.interpolate("HP: ${player.hp}"));
    }

    @Test
    void resolvesNestedPaths() {
        VellumContext context = new VellumContext().variable("player", () -> Map.of("hp", 12));
        ExpressionResolver resolver = new ExpressionResolver(context);

        assertEquals("12", resolver.interpolate("${player.hp}"));
    }

    @Test
    void evaluatesComparisonsAndNegation() {
        VellumContext context = new VellumContext().variable("player.hp", () -> 5);
        ExpressionResolver resolver = new ExpressionResolver(context);

        assertTrue((Boolean) resolver.evaluate(BindingExpr.of("player.hp > 0")));
        assertFalse((Boolean) resolver.evaluate(BindingExpr.of("!(player.hp > 0)")));
        assertTrue((Boolean) resolver.evaluate("player.hp >= 5 && !(player.hp == 0)"));
        assertTrue((Boolean) resolver.evaluate("player.hp == 5 || false"));
        assertTrue(resolver.matches(List.of(BindingExpr.of("player.hp > 0"))));
    }

    @Test
    void firesRegisteredActionListener() {
        AtomicBoolean fired = new AtomicBoolean();
        VellumContext context = new VellumContext().listener("buyItem", () -> fired.set(true));

        context.emit("buyItem");

        assertTrue(fired.get());
    }
}
