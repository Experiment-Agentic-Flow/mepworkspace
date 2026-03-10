export enum FileProcessingJobStepName {
  Ingestion = 'Ingestion',
  Mapping = 'Mapping',
  BusinessRulesConfiguration = 'BusinessRulesConfiguration',
  RawDataTransformation = 'RawDataTransformation',
  MatchingAndComparison = 'MatchingAndComparison',
}

export enum FileProcessingJobStepStatus {
  NotStarted = 'NotStarted',
  Processing = 'Processing',
  InProgress = 'InProgress',
  Completed = 'Completed',
  Failed = 'Failed',
  Warning = 'Warning',
}
