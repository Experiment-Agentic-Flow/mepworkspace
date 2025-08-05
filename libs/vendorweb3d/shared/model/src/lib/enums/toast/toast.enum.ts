export enum ToastMode {
  Success = 'Success',
  Error = 'Error',
  Warning = 'Warning',
}

export enum LinkMessage {
  ReviewDownloadList = 'Review Download List',
  ReviewDownloadHistory = 'Review Download History',
  ReviewRequestStatus = 'Review Request Status',
}

export enum ToastMessage {
  DownloadList = 'been added to the Download List',
  DownloadHistory = 'been downloaded',
  DownloadFailed = 'failed to be downloaded',
  BrowserNotSupport = 'Your browser does not support file system access. Please try using a different browser.',
  ReportIssue = 'Issue report submitted successfully',
}

export enum ActionType {
  Download = 'Download',
  AddToDownload = 'AddToDownload',
  ReportFittingIssue = 'ReportFittingIssue',
}
