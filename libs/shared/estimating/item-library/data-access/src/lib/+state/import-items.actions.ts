import { createAction, props } from '@ngrx/store';

export const clearSelectedFile = createAction('[ImportItems] Clear Selected File');

export const awaitingFileUpload = createAction('[ImportItems] Awaiting File Upload');

export const fileExtractionInProgress = createAction('[ImportItems] File Extraction In Progress');

export const collectionExtracted = createAction('[ImportItems] Collection Extracted');

export const fileExtractionCompleted = createAction('[ImportItems] File Extraction Completed');

export const fileExtractionFailed = createAction('[ImportItems] File Extraction Failed');

export const dataMigrationInProgress = createAction('[ImportItems] Data Migration In Progress');

export const awaitingConfirmation = createAction('[ImportItems] Awaiting Confirmation');

export const fileImportCancelled = createAction('[ImportItems] File Import Cancelled');

export const fileUploadCancelled = createAction('[ImportItems] File Upload Cancelled');

export const fileUploadSuccess = createAction('[ImportItems] File Upload Success');

export const fileUploadFailed = createAction('[ImportItems] File Upload Failed');

export const fileUploadProgressChanged = createAction('[ImportItems] File Upload Progress Changed', props<{ loadedBytes: number; bytesTotal: number }>());

export const fileUploadCompleted = createAction('[ImportItems] Upload File Completed');

export const startImportSuccess = createAction('[ImportItems] Start Import Success', props<{ url: string }>());

export const startImport = createAction('[ImportItems] Start Import', props<{ file: File }>());

export const startImportFailed = createAction('[ImportItems] Start Import Failed');

export const multiUserImportFailed = createAction('[ImportItems] Multi User Import Failed');

export const importSignalRHubConnected = createAction('[ImportItems] Import SignalR Hub Connected');

export const retryImport = createAction('[ImportItems] Retry Import');

export const importHubConnectionLost = createAction('[ImportItems] Import SignalR Hub Connection Lost');
