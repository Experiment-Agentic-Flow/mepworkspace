export interface IIngestModelResponse {
  projectId: string | null;
  modelId: string | null;
  versionId: string | null;
  addedCount: number;
  updatedCount: number;
  removedCount: number;
}
