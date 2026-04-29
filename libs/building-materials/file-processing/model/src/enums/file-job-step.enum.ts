export enum FileJobStepName {
  Ingestion = 'Ingestion',
  Mapping = 'Mapping',
  BusinessRulesConfiguration = 'BusinessRulesConfiguration',
  RawDataTransformation = 'RawDataTransformation',
  MatchingAndComparison = 'MatchingAndComparison',
}

export enum FileJobStepStatus {
  NotStarted = 'NotStarted',
  Processing = 'Processing',
  InProgress = 'InProgress',
  Completed = 'Completed',
  Failed = 'Failed',
  Warning = 'Warning',
}
