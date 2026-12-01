import { describe, expect, it } from 'vitest';
import { ConfigError, normalizeConfig } from '../src/config/index';

describe('configuration reader', () => {
  it('applies defaults for missing properties', () => {
    const config = normalizeConfig({ namespace: 'game' });

    expect(config.namespace).toBe('game');
    expect(config.inputDir).toBe('ui');
    expect(config.targets).toEqual(['bedrock', 'ir']);
  });

  it('accepts a partial target list', () => {
    expect(normalizeConfig({ targets: ['ir'] }).targets).toEqual(['ir']);
  });

  it('rejects invalid target names', () => {
    expect(() => normalizeConfig({ targets: ['java'] })).toThrowError(ConfigError);
  });

  it('rejects non-string paths', () => {
    expect(() => normalizeConfig({ javaAssetsDir: 42 })).toThrowError(ConfigError);
  });

  it('rejects non-object configuration', () => {
    expect(() => normalizeConfig([])).toThrowError(ConfigError);
  });
});
