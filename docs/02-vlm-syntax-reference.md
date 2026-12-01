# 02 — VLM Syntax Reference

This reference describes the language accepted by the current lexer, parser, and AST builder in `@vellum-ui/core`. Examples use the `xml` fence because `.vlm` is a tagged declarative language, not a general-purpose programming language.

## Program Structure

A `.vlm` file contains, in order:

1. Zero or more `style` declarations.
2. An optional `document` declaration.
3. Exactly one root node: a component or an `if` conditional.

```xml
style Card {
  padding: [4, 8],
  anchor: TopLeft
}

document "Main HUD" version "1.0.0" description "Combat overlay" author "Vellum"

Panel(use: Card, gap: 4) {
  Text("HP: ${player.hp}")
}
```

Rules enforced by the parser:

- The lexer has no comment tokens. Do not use `//` or `/* */` in `.vlm` files.
- Component kinds and property names are identifiers.
- Values are strings, numbers, booleans, identifiers, or arrays of those values.
- Only the first argument may be positional. Named arguments must follow it.
- `use` is reserved for style names.
- Style declarations must appear before the `document` declaration and root node.
- If no `document` declaration is present, metadata defaults to name `VellumDocument` and version `0.1.0`.
- `description` and `author` are optional string metadata fields.

## Components

| Component | Positional Argument | Additional Properties | Children |
| --- | --- | --- | --- |
| `Panel` | none | `gap`, `align`, `justify` | Yes |
| `Row` | none | `gap`, `align`, `justify` | Yes |
| `Column` | none | `gap`, `align`, `justify` | Yes |
| `Text` | content string | `fontSize`, `color`, `fontWeight`, `maxLines` | No |
| `Image` | source string | `size`, `alt` | No |
| `Button` | label string | `onClick`, `backgroundColor`, `textColor` | No |

All components accept the base properties listed below. Unknown properties are rejected.

```xml
Panel(anchor: TopLeft, margin: [2, 4], padding: 8, visible: true, gap: 4) {
  Row(gap: 2, align: Center, justify: End) {
    Text("Score", fontSize: 18, color: "#00F0FF", fontWeight: 700)
    Image("textures/icon.png", size: [64, 32], alt: "icon")
    Button("Buy", onClick: buyItem, textColor: "#FFFFFF")
  }
  Column(gap: 1) {
    Text("Status", maxLines: 2)
  }
}
```

### Base Properties

| Property | Accepted Values | Default | Notes |
| --- | --- | --- | --- |
| `anchor` | `TopLeft`, `TopCenter`, `TopRight`, `CenterLeft`, `Center`, `CenterRight`, `BottomLeft`, `BottomCenter`, `BottomRight` | `Center` | Identifier or quoted string. |
| `margin` | `number`, `[vertical, horizontal]`, `[top, right, bottom, left]` | `0` | Normalized to four values. |
| `padding` | Same forms as `margin` | `0` | Normalized to four values. |
| `visible` | `true`, `false` | `true` | Boolean literal. |
| `use` | Style name or array of style names | none | Not stored as a property; recorded in `styleNames`. |

`[v, h]` normalizes to `[v, h, v, h]`. A single number normalizes to `[n, n, n, n]`.

### Layout Properties

| Property | Accepted Values | Default | Meaning in IR |
| --- | --- | --- | --- |
| `gap` | number | `0` | Layout spacing between children. |
| `align` | `Start`, `Center`, `End`, `Stretch` | `Start` | Cross-axis alignment. |
| `justify` | `Start`, `Center`, `End`, `Stretch` | `Start` | Main-axis alignment. |

Alignment normalizes to `{ offset, stretch }`: `Start` → `0`, `Center` → `0.5`, `End` → `1`, and `Stretch` → `0` with `stretch: true`.

`Panel` and `Column` arrange children vertically; `Row` arranges them horizontally. The Java runtime leaves panel backgrounds transparent unless `backgroundColor` is set explicitly.

### Leaf Properties

| Property | Component | Accepted Value | Default |
| --- | --- | --- | --- |
| `fontSize` | `Text` | number | `14` |
| `color` | `Text` | string | `#FFFFFF` |
| `fontWeight` | `Text` | number | `400` |
| `maxLines` | `Text` | number | omitted |
| `size` | `Image` | `[width, height]` | `[0, 0]` |
| `alt` | `Image` | string | `""` |
| `onClick` | `Button` | identifier or string | required |
| `backgroundColor` | `Button` | string | `#000000` |
| `textColor` | `Button` | string | `#FFFFFF` |

A `Button` without a non-empty `onClick` value fails with `InvalidValue`. The compiler emits `{ kind: "EmitEvent", name }` for the handler.

## Styles

A `style` block stores raw property values under a name. Apply it with `use`. Multiple styles merge in order, then explicit arguments override the merged values.

```xml
style Card {
  padding: [4, 8],
  anchor: TopLeft
}

style Accent {
  color: "#FF4FD8"
}

Panel(use: Card, gap: 4) {
  Text("Ready", use: Accent, fontSize: 16)
  Text("Override", use: [Card, Accent], color: "#00F0FF")
}
```

An unknown style fails with `UnknownStyle`. Style properties are validated when applied, so a style containing `fontSize` cannot be used on `Panel`.

## Data Binding

`${...}` extracts an expression from a string into ordered literal and binding segments. Interpolation is accepted in text segment fields: `Text` content, `Image` source, and `Button` label. Literal-only string properties such as `color` and `alt` are not interpolated.

```xml
Panel {
  Text("HP: ${player.hp}/${player.maxHp}")
  Image("textures/${item.id}.png", size: [32, 32])
  Button("Buy ${item.name}", onClick: buyItem)
}
```

Escape a dollar sign with `\${` to keep the text literal:

```xml
Text("Price: \${gold}")
```

The AST stores this as `{ kind: "Literal", value: "Price: ${gold}" }` and records no binding.

Each expression is also collected into `stateBindings` with the root identifier as `name`, the full expression as `expression`, and the owning node IDs as `nodeIds`:

```json
{
  "name": "player",
  "expression": "player.hp",
  "nodeIds": ["text-1"]
}
```

Expression text is preserved verbatim by the TypeScript compiler. Evaluation is target-specific:

- Java uses `ExpressionResolver`: paths, numbers, strings, `true`, `false`, `null`, parentheses, `!`, unary `-`, `*`, `/`, `%`, `+`, `-`, comparisons, `==`, `!=`, `&&`, and `||`.
- The generated Bedrock bridge covers numeric and path reads plus comparisons; use your own script logic for more complex expressions.

## Events

`onClick` values become event targets. The compiler does not execute game logic; it emits the target name and hands dispatch to the platform bridge.

```xml
Row(gap: 2) {
  Button("Buy", onClick: buyItem)
  Button("Sell", onClick: "sellItem")
}
```

On Java, `VellumRenderer` calls `VellumContext.emit("buyItem")`, which runs the listener registered for that action. On Bedrock, the generated bridge exposes `vellumClickTargets`, `vellumClickHandlers`, `registerVellumClickHandlers`, and `showVellumScreen` for form-based dispatch.

## Conditionals

`if`, `else`, and `else if` branches are allowed anywhere a node is allowed. The parser captures the condition source text between parentheses.

```xml
if (player.hp > 0) {
  Text("Alive", color: "#55FF55")
} else if (player.hp == 0) {
  Text("Down", color: "#FFAA00")
} else {
  Text("Defeat", color: "#FF5555")
}
```

Before emitting a target, the layout layer flattens conditionals into renderable variants. The consequent keeps the original expression; the alternate receives `!(expression)`. Nested conditions are accumulated, and multiple variants are wrapped in a `VariantSet` in the IR.

Condition expressions are collected into `stateBindings` just like interpolated expressions. The AST `ConditionalNode` itself is not emitted as a render node.

## Errors

| Source | Error | Typical Cause |
| --- | --- | --- |
| Lexer | `UnexpectedCharacter` | A character such as `@` outside a string. |
| Parser | `UnknownStyle` | `use` references an undeclared style. |
| Parser | `UnknownProperty` | A property is not valid for the component. |
| Parser | `InvalidValue` | Unknown component, bad enum, bad array shape, missing `onClick`, or a second positional argument. |
| Parser | `ExpectedToken` / `UnexpectedToken` | Missing brace, bracket, comma, or parenthesis. |
| Parser | `InvalidDocument` | A file with no root node. |

Continue with [03 — Bedrock Integration](./03-bedrock-integration.md) to place the generated outputs in a behavior and resource pack.

---

Previous: [01 — Getting Started](./01-getting-started.md) · Next: [03 — Bedrock Integration](./03-bedrock-integration.md)
