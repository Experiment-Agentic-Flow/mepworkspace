export interface ISnapshotModelResponse {
  id: string | null;
  projectId: string | null;
  modelId: string | null;
  versionId: string | null;
  revision: number;
  size: number;
  name: string | null;
  path: string | null;
  partCount: number;
}
