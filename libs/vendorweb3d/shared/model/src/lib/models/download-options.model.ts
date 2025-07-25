import { MultiDownloadOptions } from '../enums/download/multi-download-options.enum';

export interface DownloadOptions {
  downloadOption: MultiDownloadOptions;
  applicationVersion?: number;
}
