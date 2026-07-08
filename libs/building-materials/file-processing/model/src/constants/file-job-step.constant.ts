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
  [FileJobStepStatus.Processing]: 'circle_notch',
  [FileJobStepStatus.InProgress]: 'arrow_right_circle',
  [FileJobStepStatus.Completed]: 'check_circle',
  [FileJobStepStatus.Failed]: 'cancel_circle',
  [FileJobStepStatus.Warning]: 'alert',
};

export const FILE_JOB_STEP_STATUS_LABEL: Record<FileJobStepStatus, string> = {
  [FileJobStepStatus.NotStarted]: 'Not Started Yet',
  [FileJobStepStatus.Processing]: 'Processing',
  [FileJobStepStatus.InProgress]: 'In Progress',
  [FileJobStepStatus.Completed]: 'Completed',
  [FileJobStepStatus.Failed]: 'Failed',
  [FileJobStepStatus.Warning]: 'Warning',
};
