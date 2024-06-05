import { createAction, props } from '@ngrx/store';

export const clearSelectedFile = createAction('[ImportItems] Clear Selected File');

export const fileImportCancelled = createAction('[ImportItems] File Import Cancelled');

export const fileUploadCancelled = createAction('[ImportItems] File Upload Cancelled');

export const fileUploadStarted = createAction('[ImportItems] File Upload Started');

export const fileUploadInProgress = createAction('[ImportItems] File Upload In Progress', props<{ progressValue: string; }>());

export const fileUploadCompleted = createAction('[ImportItems] Upload File Completed');

export const uploadFile = createAction('[ImportItems] Upload File', props<{ file: File }>());
