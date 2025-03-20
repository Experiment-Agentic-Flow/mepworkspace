export interface ToastConfig {
  mode: string;
  message: string;
  width: string;
  linkMessage?: LinkMessage;
  filesCount?: number;
  icon?: string;
}

export enum ToastMode {
  Success = 'Success',
  Error = 'Error',
  Warning = 'Warning',
}

export enum LinkMessage {
  ReviewDownloadList = 'Review Download List',
  ReviewDownloadHistory = 'Review Download History',
}

export enum ToastMessage {
  DownloadList = 'been added to the Download List',
  DownloadHistory = 'been downloaded',
  DownloadFailed = 'failed to download',
  BrowserNotSupport = 'Your browser does not support file system access. Please try using a different browser.',
}

export enum ActionType {
  Download = 'Download',
  AddToDownload = 'AddToDownload',
}
