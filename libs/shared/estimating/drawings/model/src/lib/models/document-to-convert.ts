export enum RunScaleDetectionOption {
  No = 0,
  YesImperial = 1,
  YesMetric = 2,
}

export interface DocumentToConvert {
  documentId: string;
  estimateId: string;
  scaleId: string;
  connectFileId: string;
  runScaleDetectionOption: RunScaleDetectionOption;
  runTitleBlockExtraction: boolean;
  autoRenamePrefix?: string;
  autoRenameSuffix?: string;
  storeFileTextData?: boolean;
  runClassifyDrawing: boolean;
}
