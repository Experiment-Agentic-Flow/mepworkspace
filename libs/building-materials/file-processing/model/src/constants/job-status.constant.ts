import { FileProcessingJobStatus } from '../enums/file-processing-job-status.enum';

export const JOB_STATUS_LABEL: Record<FileProcessingJobStatus, string> = {
  [FileProcessingJobStatus.InProgress]: 'In Progress',
  [FileProcessingJobStatus.Completed]: 'Completed',
  [FileProcessingJobStatus.Failed]: 'Failed',
  [FileProcessingJobStatus.Terminated]: 'Terminated',
};

export const JOB_STATUS_ICON: Record<FileProcessingJobStatus, string> = {
  [FileProcessingJobStatus.InProgress]: 'arrow_right_circle',
  [FileProcessingJobStatus.Completed]: 'check_circle',
  [FileProcessingJobStatus.Failed]: 'cancel_circle',
  [FileProcessingJobStatus.Terminated]: 'cancel_circle',
};
