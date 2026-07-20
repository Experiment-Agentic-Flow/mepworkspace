import { createAction, props } from '@ngrx/store';

export const clearSelectedFile = createAction('[ImportItems] Clear Selected File');

export const awaitingFileUpload = createAction('[ImportItems] Awaiting File Upload');

export const fileExtractionInProgress = createAction('[ImportItems] File Extraction In Progress');

export const collectionExtractionInProgress = createAction(
  '[ImportItems] Collection Extraction In Progress',
  props<{ estimatedTimeRemaining: number; progressValue: number }>()
);

export const fileExtractionCompleted = createAction('[ImportItems] File Extraction Completed');

export const fileExtractionFailed = createAction('[ImportItems] File Extraction Failed');

export const dataStagingInProgress = createAction(
  '[ImportItems] Data Staging In Progress',
  props<{ estimatedTimeRemaining: number; progressValue: number }>()
);

export const dataStagingFailed = createAction('[ImportItems] Data Staging Failed');

export const dataStaged = createAction('[ImportItems] Data Staged');

export const confirmingImport = createAction('[ImportItems] Confirming Import');

export const confirmingImportFailed = createAction('[ImportItems] Confirming Import Failed');

export const importCompletedSuccess = createAction('[ImportItems] Import Completed Success');

export const fileUploadCancelled = createAction('[ImportItems] File Upload Cancelled');

export const fileUploadSuccess = createAction('[ImportItems] File Upload Success');

export const fileUploadFailed = createAction('[ImportItems] File Upload Failed');

export const fileUploadProgressChanged = createAction(
  '[ImportItems] File Upload Progress Changed',
  props<{ loadedBytes: number; bytesTotal: number }>()
);

export const fileUploadCompleted = createAction('[ImportItems] File Upload Completed');

export const startImportSuccess = createAction(
  '[ImportItems] Start Import Success',
  props<{ fileUploadUrl: string }>()
);

export const startImport = createAction(
  '[ImportItems] Start Import',
  props<{ file: File; columnMappings?: Record<string, string> }>()
);

export const startImportFailed = createAction('[ImportItems] Start Import Failed');

export const dataAlreadyExtracted = createAction('[ImportItems] Data Already Extracted');

export const importSignalRHubConnected = createAction('[ImportItems] Import SignalR Hub Connected');

export const retryImport = createAction('[ImportItems] Retry Import');

export const importHubConnectionLost = createAction('[ImportItems] Import SignalR Hub Connection Lost');

export const confirmImport = createAction('[ImportItems] Confirm Import');

export const confirmImportSuccess = createAction('[ImportItems] Confirm Import Success');

export const confirmImportFailed = createAction('[ImportItems] Confirm Import Failed');

export const importCancelRequested = createAction('[ImportItems] Import Cancel Requested');

export const importCancelSuccess = createAction(
  '[ImportItems] Import Cancel Success',
  props<{ importRequestId?: string }>()
);

export const importCancelFailed = createAction(
  '[ImportItems] Import Cancel Failed',
  props<{ importRequestId: string }>()
);
