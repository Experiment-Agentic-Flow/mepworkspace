import { FileJobStatus } from '../enums';

export const FILE_JOB_STATUS_LABEL: Record<FileJobStatus, string> = {
  [FileJobStatus.InProgress]: 'In Progress',
  [FileJobStatus.Completed]: 'Completed',
  [FileJobStatus.Failed]: 'Failed',
  [FileJobStatus.Terminated]: 'Terminated',
};

export const FILE_JOB_STATUS_ICON: Record<FileJobStatus, string> = {
  [FileJobStatus.InProgress]: 'arrow_right_circle',
  [FileJobStatus.Completed]: 'check_circle',
  [FileJobStatus.Failed]: 'cancel_circle',
  [FileJobStatus.Terminated]: 'cancel_circle',
};
