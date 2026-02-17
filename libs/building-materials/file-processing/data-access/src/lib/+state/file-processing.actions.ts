import { createAction, props } from '@ngrx/store';
import { FileProcessingState } from './file-processing.reducer';
import { FileProcessingEntity } from './file-processing.models';

export const initFileProcessing = createAction('[FileProcessing Page] Init');

export const loadFileProcessingSuccess = createAction(
  '[FileProcessing/API] Load FileProcessing Success',
  props<{ fileProcessing: FileProcessingEntity[] }>()
);
export const resetState = createAction('[FileProcessing Page] Reset State');
export const loadFileProcessingFailure = createAction(
  '[FileProcessing/API] Load FileProcessing Failure',
  props<{ error: string }>()
);
