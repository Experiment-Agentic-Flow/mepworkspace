export type JsonPatchOperationType = 'add' | 'remove' | 'replace' | 'move' | 'copy' | 'test';

export interface IJsonPatchOperation {
  op: JsonPatchOperationType;
  path: string;
  value?: unknown;
  from?: string;
}
