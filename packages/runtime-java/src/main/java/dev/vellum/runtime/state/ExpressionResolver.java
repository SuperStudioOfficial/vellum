package dev.vellum.runtime.state;

import dev.vellum.runtime.ir.BindingExpr;
import dev.vellum.runtime.ir.TextSegment;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public final class ExpressionResolver {
    private final VellumContext context;

    public ExpressionResolver(VellumContext context) {
        this.context = Objects.requireNonNull(context, "context");
    }

    public Object evaluate(BindingExpr expression) {
        return evaluate(expression.source());
    }

    public Object evaluate(String expression) {
        return new Parser(expression == null ? "" : expression, context).parse();
    }

    public String interpolate(String template) {
        if (template == null) {
            return "";
        }
        StringBuilder result = new StringBuilder();
        int cursor = 0;
        while (cursor < template.length()) {
            int start = template.indexOf("${", cursor);
            if (start < 0) {
                result.append(template, cursor, template.length());
                break;
            }
            int end = template.indexOf('}', start + 2);
            if (end < 0) {
                result.append(template, cursor, template.length());
                break;
            }
            result.append(template, cursor, start);
            result.append(stringify(evaluate(template.substring(start + 2, end))));
            cursor = end + 1;
        }
        return result.toString();
    }

    public String render(List<TextSegment> segments) {
        StringBuilder result = new StringBuilder();
        for (TextSegment segment : segments) {
            if (segment instanceof TextSegment.Literal literal) {
                result.append(literal.value());
            } else if (segment instanceof TextSegment.Binding binding) {
                result.append(stringify(evaluate(binding.expression())));
            }
        }
        return result.toString();
    }

    public boolean matches(List<BindingExpr> conditions) {
        for (BindingExpr condition : conditions) {
            if (!truthy(evaluate(condition))) {
                return false;
            }
        }
        return true;
    }

    public static String stringify(Object value) {
        if (value == null) {
            return "";
        }
        if (value instanceof Double number) {
            if (number.isNaN() || number.isInfinite()) {
                return number.toString();
            }
            return BigDecimal.valueOf(number).stripTrailingZeros().toPlainString();
        }
        if (value instanceof Float number) {
            return BigDecimal.valueOf(number.doubleValue()).stripTrailingZeros().toPlainString();
        }
        if (value instanceof Boolean bool) {
            return bool.toString();
        }
        return value.toString();
    }

    public static String actionName(Object value) {
        if (value instanceof Map<?, ?> map) {
            return stringify(map.get("name"));
        }
        return stringify(value);
    }

    private static boolean truthy(Object value) {
        if (value == null) {
            return false;
        }
        if (value instanceof Boolean bool) {
            return bool;
        }
        if (value instanceof Number number) {
            return number.doubleValue() != 0;
        }
        if (value instanceof String text) {
            return !text.isBlank() && !"false".equalsIgnoreCase(text.strip());
        }
        return true;
    }

    private static int compare(Object left, Object right) {
        if (left instanceof Number leftNumber && right instanceof Number rightNumber) {
            return Double.compare(leftNumber.doubleValue(), rightNumber.doubleValue());
        }
        return stringify(left).compareTo(stringify(right));
    }

    private static boolean equal(Object left, Object right) {
        if (left instanceof Number leftNumber && right instanceof Number rightNumber) {
            return Double.compare(leftNumber.doubleValue(), rightNumber.doubleValue()) == 0;
        }
        if (left == null || right == null) {
            return left == right;
        }
        return stringify(left).equals(stringify(right));
    }

    private static double number(Object value) {
        if (value instanceof Number number) {
            return number.doubleValue();
        }
        if (value instanceof Boolean bool) {
            return bool ? 1 : 0;
        }
        try {
            return Double.parseDouble(stringify(value));
        } catch (NumberFormatException ignored) {
            return 0;
        }
    }

    private static final class Parser {
        private final String source;
        private final VellumContext context;
        private int position;

        private Parser(String source, VellumContext context) {
            this.source = source;
            this.context = context;
        }

        private Object parse() {
            Object value = parseOr();
            skipWhitespace();
            if (position < source.length()) {
                throw new IllegalArgumentException("Unexpected token at " + position + " in " + source);
            }
            return value;
        }

        private Object parseOr() {
            Object left = parseAnd();
            while (consume("||")) {
                Object right = parseAnd();
                left = truthy(left) || truthy(right);
            }
            return left;
        }

        private Object parseAnd() {
            Object left = parseEquality();
            while (consume("&&")) {
                Object right = parseEquality();
                left = truthy(left) && truthy(right);
            }
            return left;
        }

        private Object parseEquality() {
            Object left = parseComparison();
            while (true) {
                if (consume("==")) {
                    left = equal(left, parseComparison());
                } else if (consume("!=")) {
                    left = !equal(left, parseComparison());
                } else {
                    return left;
                }
            }
        }

        private Object parseComparison() {
            Object left = parseAdditive();
            while (true) {
                if (consume(">=")) {
                    left = compare(left, parseAdditive()) >= 0;
                } else if (consume("<=")) {
                    left = compare(left, parseAdditive()) <= 0;
                } else if (consume(">")) {
                    left = compare(left, parseAdditive()) > 0;
                } else if (consume("<")) {
                    left = compare(left, parseAdditive()) < 0;
                } else {
                    return left;
                }
            }
        }

        private Object parseAdditive() {
            Object left = parseMultiplicative();
            while (true) {
                if (consume("+")) {
                    left = number(left) + number(parseMultiplicative());
                } else if (consume("-")) {
                    left = number(left) - number(parseMultiplicative());
                } else {
                    return left;
                }
            }
        }

        private Object parseMultiplicative() {
            Object left = parseUnary();
            while (true) {
                if (consume("*")) {
                    left = number(left) * number(parseUnary());
                } else if (consume("/")) {
                    left = number(left) / number(parseUnary());
                } else if (consume("%")) {
                    left = number(left) % number(parseUnary());
                } else {
                    return left;
                }
            }
        }

        private Object parseUnary() {
            skipWhitespace();
            if (consume("!")) {
                return !truthy(parseUnary());
            }
            if (consume("-")) {
                return -number(parseUnary());
            }
            return parsePrimary();
        }

        private Object parsePrimary() {
            skipWhitespace();
            if (position >= source.length()) {
                return null;
            }
            char current = source.charAt(position);
            if (current == '(') {
                position++;
                Object value = parseOr();
                skipWhitespace();
                if (position >= source.length() || source.charAt(position) != ')') {
                    throw new IllegalArgumentException("Missing closing parenthesis in " + source);
                }
                position++;
                return value;
            }
            if (current == '"' || current == '\'') {
                return parseQuoted(current);
            }
            if (Character.isDigit(current)) {
                return parseNumber();
            }
            if (matchesWord("true")) {
                return true;
            }
            if (matchesWord("false")) {
                return false;
            }
            if (matchesWord("null")) {
                return null;
            }
            return context.value(parsePath());
        }

        private String parseQuoted(char quote) {
            position++;
            StringBuilder value = new StringBuilder();
            while (position < source.length()) {
                char current = source.charAt(position++);
                if (current == quote) {
                    return value.toString();
                }
                if (current == '\\' && position < source.length()) {
                    char escaped = source.charAt(position++);
                    value.append(switch (escaped) {
                        case 'n' -> '\n';
                        case 't' -> '\t';
                        case 'r' -> '\r';
                        default -> escaped;
                    });
                } else {
                    value.append(current);
                }
            }
            throw new IllegalArgumentException("Unterminated string in " + source);
        }

        private Object parseNumber() {
            int start = position;
            while (position < source.length()) {
                char current = source.charAt(position);
                char previous = position == start ? '\0' : source.charAt(position - 1);
                boolean exponentSign = (current == '+' || current == '-') && (previous == 'e' || previous == 'E');
                if (Character.isDigit(current) || current == '.' || current == 'e' || current == 'E' || exponentSign) {
                    position++;
                } else {
                    break;
                }
            }
            String token = source.substring(start, position);
            if (token.indexOf('.') < 0 && token.indexOf('e') < 0 && token.indexOf('E') < 0) {
                try {
                    return Long.parseLong(token);
                } catch (NumberFormatException ignored) {
                    return 0L;
                }
            }
            try {
                return Double.parseDouble(token);
            } catch (NumberFormatException ignored) {
                return 0D;
            }
        }

        private String parsePath() {
            int start = position;
            while (position < source.length()) {
                char current = source.charAt(position);
                if (Character.isJavaIdentifierPart(current) || current == '.' || current == '-' || current == '/' || current == ':') {
                    position++;
                } else {
                    break;
                }
            }
            if (start == position) {
                position++;
            }
            return source.substring(start, position);
        }

        private boolean matchesWord(String word) {
            skipWhitespace();
            if (!source.startsWith(word, position)) {
                return false;
            }
            int end = position + word.length();
            if (end < source.length() && Character.isJavaIdentifierPart(source.charAt(end))) {
                return false;
            }
            position = end;
            return true;
        }

        private boolean consume(String token) {
            skipWhitespace();
            if (!source.startsWith(token, position)) {
                return false;
            }
            position += token.length();
            return true;
        }

        private void skipWhitespace() {
            while (position < source.length() && Character.isWhitespace(source.charAt(position))) {
                position++;
            }
        }
    }
}
