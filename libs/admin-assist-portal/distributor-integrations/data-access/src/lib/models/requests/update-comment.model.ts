export interface UpdateComment {
  path: string;
  op: string;
  value: string | number | boolean | null;
}