import { createAction, props } from '@ngrx/store';
import { TransferProgressEvent } from '@azure/core-rest-pipeline';

export const clearSelectedFile = createAction('[ImportItems] Clear Selected File');

export const fileImportCancelled = createAction('[ImportItems] File Import Cancelled');

export const fileUploadCancelled = createAction('[ImportItems] File Upload Cancelled');

export const fileUploadProgressChanged = createAction('[ImportItems] File Upload Progress Changed', props<{ event: TransferProgressEvent; bytesTotal: number }>());

export const fileUploadCompleted = createAction('[ImportItems] Upload File Completed');

export const uploadFile = createAction('[ImportItems] Upload File', props<{ url: string }>());

export const startImport = createAction('[ImportItems] Start Import', props<{ file: File }>());

export const fileImportStarted = createAction('[ImportItems] File Import Started');
