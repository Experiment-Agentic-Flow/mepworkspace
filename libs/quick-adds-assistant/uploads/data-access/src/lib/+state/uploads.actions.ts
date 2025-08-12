import { createAction, props } from '@ngrx/store';
import { UploadsState } from './uploads.reducer';
import { PaginatedUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

export const uploadsEffectsInit = createAction('[Uploads] Init');
export const updateUploadsState = createAction('[Uploads] Update State', props<{ restoredState: UploadsState }>());
export const resetState = createAction('[Uploads] Reset Uploads State');

export const uploadCSVFile = createAction('[Uploads] Upload CSV File', props<{ file: File }>());
export const uploadCSVFileSuccess = createAction('[Uploads] Upload CSV File Success');
export const uploadCSVFileFailure = createAction(
  '[Uploads]  Upload CSV File Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);

export const clearCSVUploaded = createAction('[Uploads] Clear CSV Uploaded');

export const loadUploads = createAction('[Uploads] Load Uploads', props<{ pageSize: number; pageNumber: number }>());
export const loadUploadsSuccess = createAction(
  '[Uploads] Load Uploads Success',
  props<{ uploads: PaginatedUploads }>()
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadUploadsFailure = createAction('[Uploads] Load Uploads Failure', props<{ errorMessage: any }>());
export const clearUploads = createAction('[Uploads] Clear Uploads');

export const reloadUploads = createAction('[Uploads] Reload Uploads');
export const resetReloadUploads = createAction('[Uploads] Reset Reload Uploads');

export const pause = createAction('[Uploads] Pause', props<{ fileUploadId: number, fileName: string }>());
export const pauseSuccess = createAction('[Uploads] Pause Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const pauseFailure = createAction('[Uploads] Pause Failure', props<{ errorMessage: any }>());

export const resume = createAction('[Uploads] Resume', props<{ fileUploadId: number }>());
export const resumeSuccess = createAction('[Uploads] Resume Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const resumeFailure = createAction('[Uploads] Resume Failure', props<{ errorMessage: any }>());

export const cancel = createAction('[Uploads] Cancel', props<{ fileUploadId: number, fileName: string }>());
export const cancelSuccess = createAction('[Uploads] Cancel Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const cancelFailure = createAction('[Uploads] Cancel Failure', props<{ errorMessage: any }>());