import { UploadStatus } from '../enums/upload-status.enum';

export const UploadStatusTooltips: Partial<Record<UploadStatus, string>> = {
  [UploadStatus.Pending]: 'File is waiting to be processed. Processing the file will start automatically.',
  [UploadStatus.Processing]: 'File is processing. We will notify you when it’s done.',
  [UploadStatus.Completed]: 'File is ready to download',
};
