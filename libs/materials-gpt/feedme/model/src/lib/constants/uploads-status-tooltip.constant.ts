import { UploadStatus } from '../enums/upload-status.enum';

export const UploadStatusTooltips: Partial<Record<UploadStatus, string>> = {
  [UploadStatus.Completed]: 'Upload Completed',
  [UploadStatus.Uploaded]: 'File is waiting to be processed. Processing the file will start automatically.',
  [UploadStatus.Processing]: 'File is processing. We will notify you when it’s done.',
};
