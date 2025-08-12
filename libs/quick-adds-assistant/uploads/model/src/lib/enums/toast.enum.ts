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
  Cancelled = 'was cancelled.'
}

export enum ActionType {
  Downloaded = 'Downloaded',
  Uploaded = 'Uploaded',
  Uploading = 'Uploading',
  Loading = 'Loading',
  UploadingFailed = 'UploadingFailed',
  Cancelled = 'Cancelled',
  Paused = 'Paused',
}
