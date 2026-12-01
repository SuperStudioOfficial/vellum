import type { VellumConfig } from './types.js';

export const DEFAULT_CONFIG: VellumConfig = {
  namespace: 'vellum',
  inputDir: 'ui',
  targets: ['bedrock', 'ir'],
  bedrockResourcePackDir: 'build/resource_pack/ui',
  bedrockBehaviorPackDir: 'build/behavior_pack/scripts/vellum',
  javaAssetsDir: 'build/java/assets/vellum',
};
