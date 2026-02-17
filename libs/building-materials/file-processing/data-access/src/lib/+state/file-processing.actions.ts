import { createAction, props } from '@ngrx/store';
import { FileProcessingState } from './file-processing.reducer';
import { FileProcessingEntity } from '@hcworkspace/building-materials/file-processing/model';

export const fileProcessingInit = createAction('[FileProcessing Page] Init');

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
