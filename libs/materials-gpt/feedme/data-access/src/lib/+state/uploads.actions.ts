import { createAction, props } from '@ngrx/store';
import { UploadsState } from './uploads.reducer';
import { PaginatedFileUploads, PaginatedResultUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

export const uploadsEffectsInit = createAction('[Uploads] Init');
export const updateUploadsState = createAction('[Uploads] Update State', props<{ restoredState: UploadsState }>());
export const resetState = createAction('[Uploads] Reset Uploads State');

export const uploadFile = createAction('[Uploads] Upload File', props<{ file: File, documentType: string }>());
export const uploadFileSuccess = createAction('[Uploads] Upload File Success');
export const uploadFileFailure = createAction(
  '[Uploads]  Upload File Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);

export const clearFileUploaded = createAction('[Uploads] Clear File Uploaded');

export const loadFileUploads = createAction(
  '[Uploads] Load File Uploads',
  props<{ pageSize: number; pageNumber: number }>()
);
export const loadFileUploadsSuccess = createAction(
  '[Uploads] Load File Uploads Success',
  props<{ uploads: PaginatedFileUploads }>()
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadFileUploadsFailure = createAction(
  '[Uploads] Load File Uploads Failure',
  props<{ errorMessage: any }>()
);
export const clearFileUploads = createAction('[Uploads] Clear File Uploads');

export const reloadFileUploadsGrid = createAction('[Uploads] Reload File Uploads Grid');
export const resetReloadFileUploads = createAction('[Uploads] Reset Reload File Uploads');

export const deleteFile = createAction(
  '[Uploads] Delete File',
  props<{ fileId: number; fileName: string }>()
);
export const deleteFileSuccess = createAction('[Uploads] Delete File Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const deleteFileFailure = createAction('[Uploads] Delete File Failure', props<{ errorMessage: any }>());

