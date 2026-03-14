import { FileJobStepName, FileJobStepStatus } from '../enums';

export const FILE_JOB_STEP_NAME_LABEL: Record<FileJobStepName, string> = {
  [FileJobStepName.Ingestion]: 'Ingestion',
  [FileJobStepName.Mapping]: 'Mapping',
  [FileJobStepName.BusinessRulesConfiguration]: 'Business Rules Configuration',
  [FileJobStepName.RawDataTransformation]: 'Raw Data Transformation',
  [FileJobStepName.MatchingAndComparison]: 'Matching and Comparison',
};

export const FILE_JOB_STEP_STATUS_ICON: Record<FileJobStepStatus, string> = {
  [FileJobStepStatus.NotStarted]: 'circle_outline',
  [FileJobStepStatus.Processing]: 'arrow_right_circle',
  [FileJobStepStatus.InProgress]: 'arrow_right_circle',
  [FileJobStepStatus.Completed]: 'check_circle',
  [FileJobStepStatus.Failed]: 'cancel_circle',
  [FileJobStepStatus.Warning]: 'alert',
};
