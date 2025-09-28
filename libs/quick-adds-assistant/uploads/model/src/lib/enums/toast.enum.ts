export enum ToastMode {
  Success = 'Success',
  Error = 'Error',
  Info = 'Info',
}

export enum ToastMessage {
  Uploading = 'is uploading. Do not close the window.',
  Downloaded = 'was downloaded.',
  Uploaded = 'was uploaded.',
  FailedToUpload = 'was failed to upload.',
  FailedToLoad = 'Unable to load uploads. Please try again later.',
  Paused = 'was paused.',
  Cancelled = 'was cancelled.',
  GenerateAnalyticsReportSuccess = 'Analytics has been generated successfully.',
  GeneratingAnalyticsReportInProgress = 'Generating analytics. Do not close the window.'
}

export enum ActionType {
  Downloaded = 'Downloaded',
  Uploaded = 'Uploaded',
  Uploading = 'Uploading',
  Loading = 'Loading',
  UploadingFailed = 'UploadingFailed',
  Cancelled = 'Cancelled',
  Paused = 'Paused',
  GenerateAnalyticsReportSuccess = 'GenerateAnalyticsReportSuccess',
  GeneratingAnalyticsReportInProgress = 'GeneratingAnalyticsReportInProgress',
}
