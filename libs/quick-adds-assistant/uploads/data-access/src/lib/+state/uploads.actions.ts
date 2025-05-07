import { createAction, props } from '@ngrx/store';
import { UploadsState } from './uploads.reducer';

export const uploadsEffectsInit = createAction('[Uploads] Init');
export const updateUploadsState = createAction(
  '[Uploads] Update State',
  props<{ restoredState: UploadsState }>()
);
export const resetState = createAction('[Uploads] Reset Uploads State');

export const uploadCSVFile = createAction('[Uploads] Upload CSV File', props<{ fileName: string }>());
export const uploadCSVFileSuccess = createAction('[Uploads] Upload CSV File Success');
export const uploadCSVFileFailure = createAction(
  '[Uploads]  Upload CSV File Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);