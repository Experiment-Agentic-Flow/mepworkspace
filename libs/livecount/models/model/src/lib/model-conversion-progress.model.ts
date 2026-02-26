export enum ModelConversionStage {
  Started = 1,
  DownloadingModel = 2,
  ExtractingElements = 3,
  UploadingContent = 4,
  Completed = 5,
}

/**
 * Maps each conversion stage to its display progress percentage.
 */
export const STAGE_PROGRESS_MAP: Record<ModelConversionStage, number> = {
  [ModelConversionStage.Started]: 0,
  [ModelConversionStage.DownloadingModel]: 10,
  [ModelConversionStage.ExtractingElements]: 50,
  [ModelConversionStage.UploadingContent]: 80,
  [ModelConversionStage.Completed]: 100,
};

export interface ModelConversionProgress {
  jobModelId: string;
  currentStage: number;
}
