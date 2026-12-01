export function sanitizeName(value: string): string {
  const sanitized = value.replace(/[^A-Za-z0-9_]/g, '_');
  return sanitized.length === 0 ? 'control' : sanitized;
}

export function createBindingName(controlName: string, suffix: string): string {
  return `${controlName}_${suffix}`;
}

export function createBindingReference(bindingName: string): string {
  return `#${bindingName}`;
}
