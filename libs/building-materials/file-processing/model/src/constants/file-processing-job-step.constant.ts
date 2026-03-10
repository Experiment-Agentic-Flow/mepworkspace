import { FileProcessingJobStepName, FileProcessingJobStepStatus } from '../enums';

export const JOB_STEP_NAME_LABEL: Record<FileProcessingJobStepName, string> = {
  [FileProcessingJobStepName.Ingestion]: 'Ingestion',
  [FileProcessingJobStepName.Mapping]: 'Mapping',
  [FileProcessingJobStepName.BusinessRulesConfiguration]: 'Business Rules Configuration',
  [FileProcessingJobStepName.RawDataTransformation]: 'Raw Data Transformation',
  [FileProcessingJobStepName.MatchingAndComparison]: 'Matching and Comparison',
};

export const JOB_STEP_STATUS_ICON: Record<FileProcessingJobStepStatus, string> = {
  [FileProcessingJobStepStatus.NotStarted]: 'circle_outline',
  [FileProcessingJobStepStatus.Processing]: 'arrow_right_circle',
  [FileProcessingJobStepStatus.InProgress]: 'arrow_right_circle',
  [FileProcessingJobStepStatus.Completed]: 'check_circle',
  [FileProcessingJobStepStatus.Failed]: 'cancel_circle',
  [FileProcessingJobStepStatus.Warning]: 'alert',
};
