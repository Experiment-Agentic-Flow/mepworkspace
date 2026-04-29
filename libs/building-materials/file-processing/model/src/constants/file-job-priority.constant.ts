import { FileJobPriority } from '../enums';

export const FILE_JOB_PRIORITY_ICON: Record<FileJobPriority, string> = {
  [FileJobPriority.Urgent]: 'chevron_double_up',
  [FileJobPriority.High]: 'sort_arrow_up',
  [FileJobPriority.Medium]: 'item_equals',
  [FileJobPriority.Low]: 'sort_arrow_down',
};
