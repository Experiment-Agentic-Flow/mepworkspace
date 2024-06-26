import { createAction, props } from '@ngrx/store';

export const clearSelectedFile = createAction('[ImportItems] Clear Selected File');

export const awaitingFileUpload = createAction('[ImportItems] Awaiting File Upload');

export const dataExtractionInProgress = createAction('[ImportItems] Data Extraction In Progress');

export const dataExtractionCompleted = createAction('[ImportItems] Data Extraction Completed');

export const fileImportCancelled = createAction('[ImportItems] File Import Cancelled');

export const fileUploadCancelled = createAction('[ImportItems] File Upload Cancelled');

export const fileUploadProgressChanged = createAction('[ImportItems] File Upload Progress Changed', props<{ loadedBytes: number; bytesTotal: number }>());

export const fileUploadCompleted = createAction('[ImportItems] Upload File Completed');

export const uploadFile = createAction('[ImportItems] Upload File', props<{ url: string }>());

export const startImport = createAction('[ImportItems] Start Import', props<{ file: File }>());

export const fileImportStarted = createAction('[ImportItems] File Import Started');
