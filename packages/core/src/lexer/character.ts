export function isWhitespace(char: string): boolean {
  return char === ' ' || char === '\t' || char === '\r' || char === '\n';
}

export function isDigit(char: string): boolean {
  return char >= '0' && char <= '9';
}

export function isIdentifierStart(char: string): boolean {
  return (char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z') || char === '_';
}

export function isIdentifierPart(char: string): boolean {
  return isIdentifierStart(char) || isDigit(char);
}
