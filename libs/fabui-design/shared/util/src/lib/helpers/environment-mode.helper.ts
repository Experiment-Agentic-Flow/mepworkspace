export type FabuiEnvironmentType = 'dev' | 'stg' | 'prod' | 'prod-local';
export type EnvMode = 'internal' | 'external';

/**
 * Resolve feature-visibility mode from app environment type.
 * - internal: local/dev prototyping mode
 * - external: constrained shareout mode
 */
export function resolveEnvironmentMode(type: string): EnvMode {
  if (type === 'stg' || type === 'prod') {
    return 'external';
  }
  if (type === 'dev' || type === 'prod-local') {
    return 'internal';
  }
  throw new Error(`Unsupported fabui-design environment.type: ${type}`);
}

/** Map app-specific env labels to values accepted by shared platform tokens. */
export function resolvePlatformEnvironmentType(type: string): 'dev' | 'stg' | 'prod' {
  if (type === 'prod-local') {
    return 'prod';
  }
  if (type === 'dev' || type === 'stg' || type === 'prod') {
    return type;
  }
  throw new Error(`Unsupported fabui-design environment.type for platform tokens: ${type}`);
}
