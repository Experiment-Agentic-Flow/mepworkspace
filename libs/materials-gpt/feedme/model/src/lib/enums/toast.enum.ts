export enum ToastMode {
  Success = 'Success',
  Error = 'Error',
  Info = 'Info',
}

export enum ToastMessage {
  Uploading = 'is uploading. Do not close the window.',
  Uploaded = 'was uploaded.',
  FailedToUpload = 'was failed to upload.',
  FailedToLoad = 'Unable to load uploads. Please try again later.',
  Deleted = 'was deleted.',
  Downloading = 'is downloading. Do not close the window.',
  DownloadingFailed = 'was failed to download. Please try again later.',
  PreviewFailed = 'was failed to preview. Please try again later.',
}

export enum ActionType {
  Downloading = 'Downloading',
  Uploaded = 'Uploaded',
  Uploading = 'Uploading',
  Loading = 'Loading',
  UploadingFailed = 'UploadingFailed',
  Deleted = 'Deleted',
  DownloadingFailed = 'DownloadingFailed',
  PreviewFailed = 'PreviewFailed',
}
