import { JobPriority } from '../enums';

export const JOB_PRIORITY_ICON: Record<JobPriority, string> = {
  [JobPriority.Urgent]: 'exclamation_mark',
  [JobPriority.High]: 'sort_arrow_up',
  [JobPriority.Medium]: 'item_equals',
  [JobPriority.Low]: 'sort_arrow_down',
};
