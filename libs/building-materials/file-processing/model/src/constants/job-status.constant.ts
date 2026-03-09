import { JobStatus } from '../enums/job-status.enum';

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  [JobStatus.InProgress]: 'In Progress',
  [JobStatus.Completed]: 'Completed',
  [JobStatus.Failed]: 'Failed',
  [JobStatus.Terminated]: 'Terminated',
};

export const JOB_STATUS_ICON: Record<JobStatus, string> = {
  [JobStatus.InProgress]: 'arrow_right_circle',
  [JobStatus.Completed]: 'check_circle',
  [JobStatus.Failed]: 'cancel_circle',
  [JobStatus.Terminated]: 'cancel_circle',
};
