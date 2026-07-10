import type { IJsonPatchOperation } from '@hcworkspace/fabui/shared/common/models';

export type { JsonPatchOperationType, IJsonPatchOperation } from '@hcworkspace/fabui/shared/common/models';

export const JSON_PATCH_CONTENT_TYPE = 'application/json-patch+json';

export function createReplaceJsonPatchOperation(path: string, value: unknown): IJsonPatchOperation {
  const escapedPath = path
    .replace(/^\/+/, '')
    .split('/')
    .map((segment) => segment.replace(/~/g, '~0').replace(/\//g, '~1'))
    .join('/');

  return {
    op: 'replace',
    path: `/${escapedPath}`,
    value,
  };
}

