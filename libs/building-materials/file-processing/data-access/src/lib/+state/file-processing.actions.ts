import { createAction, props } from '@ngrx/store';
import { FileProcessingState } from './file-processing.reducer';
import { FileProcessingEntity, FileUploadResponse } from '@hcworkspace/building-materials/file-processing/model';

export const updateFileProcessingState = createAction(
  '[FileProcessing Page] Update State',
  props<{ restoredState: FileProcessingState }>()
);
export const resetState = createAction('[FileProcessing Page] Reset State');

export const loadFileProcessingSuccess = createAction(
  '[FileProcessing Page] Load FileProcessing Success',
  props<{ fileProcessing: FileProcessingEntity[] }>()
);
export const loadFileProcessingFailure = createAction(
  '[FileProcessing Page] Load FileProcessing Failure',
  props<{ error: string }>()
);

export const uploadFile = createAction('[FileProcessing Page] Upload File', props<{ file: File }>());
export const uploadFileSuccess = createAction(
  '[FileProcessing Page] Upload File Success',
  props<{ response: FileUploadResponse }>()
);
export const uploadFileFailure = createAction('[FileProcessing Page] Upload File Failure', props<{ error: string }>());

export const deleteFile = createAction('[FileProcessing Page] Delete File', props<{ id: string }>());
export const deleteFileSuccess = createAction('[FileProcessing Page] Delete File Success');
export const deleteFileFailure = createAction('[FileProcessing Page] Delete File Failure', props<{ error: string }>());
