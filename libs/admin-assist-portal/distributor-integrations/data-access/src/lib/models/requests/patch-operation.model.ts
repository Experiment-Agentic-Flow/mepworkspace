export interface PatchOperation {
  path: string;
  op: string;
  value: string | number | boolean | null;
}
