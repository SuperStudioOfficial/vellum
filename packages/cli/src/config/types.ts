export type BuildTarget = 'bedrock' | 'ir';

export interface VellumConfig {
  readonly namespace: string;
  readonly inputDir: string;
  readonly targets: readonly BuildTarget[];
  readonly bedrockResourcePackDir: string;
  readonly bedrockBehaviorPackDir: string;
  readonly javaAssetsDir: string;
}
