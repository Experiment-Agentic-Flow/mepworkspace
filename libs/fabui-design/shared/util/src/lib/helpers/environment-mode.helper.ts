export type FabuiEnvironmentType = 'local' | 'dev' | 'stg' | 'prod' | 'prod-local';
export type EnvMode = 'internal' | 'dev-deployed' | 'external';

/**
 * Resolve feature-visibility mode from app environment type.
 * - internal: localhost prototyping mode (full local override freedom)
 * - dev-deployed: deployed dev site, forced to dev preset (no local overrides)
 * - external: stg/prod constrained shareout mode
 */
export function resolveEnvironmentMode(type: string): EnvMode {
  if (type === 'stg' || type === 'prod') {
    return 'external';
  }
  if (type === 'dev') {
    return 'dev-deployed';
  }
  if (type === 'local' || type === 'prod-local') {
    return 'internal';
  }
  throw new Error(`Unsupported fabui-design environment.type: ${type}`);
}

/** Map app-specific env labels to values accepted by shared platform tokens. */
export function resolvePlatformEnvironmentType(type: string): 'dev' | 'stg' | 'prod' {
  if (type === 'prod-local') {
    return 'prod';
  }
  if (type === 'local') {
    return 'dev';
  }
  if (type === 'dev' || type === 'stg' || type === 'prod') {
    return type;
  }
  throw new Error(`Unsupported fabui-design environment.type for platform tokens: ${type}`);
}
