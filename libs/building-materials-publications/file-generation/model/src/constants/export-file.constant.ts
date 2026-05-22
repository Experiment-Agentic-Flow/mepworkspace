import { ExportFileStatus } from '../enums/export-file-status.enum';

export const ExportFileStatusLabel = {
  [ExportFileStatus.InProgress]: 'In Progress',
  [ExportFileStatus.Ready]: 'Ready',
  [ExportFileStatus.Failed]: 'Failed',
  [ExportFileStatus.Merged]: 'Merged',
  [ExportFileStatus.MergeInProgress]: 'Merging',
  [ExportFileStatus.MergeFailed]: 'Merge Failed',
};
