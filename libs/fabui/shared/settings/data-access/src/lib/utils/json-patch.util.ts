export type JsonPatchOperationType = 'add' | 'remove' | 'replace' | 'move' | 'copy' | 'test';

export interface IJsonPatchOperation {
  op: JsonPatchOperationType;
  path: string;
  value?: unknown;
  from?: string;
}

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
