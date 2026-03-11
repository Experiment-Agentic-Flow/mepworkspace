import { createAction, props } from '@ngrx/store';
import { FileGenerationState } from './file-generation.reducer';
import { FileGenerationEntity } from '@hcworkspace/building-materials-publications/file-generation/model';

export const fileGenerationInit = createAction('[FileGeneration Page] Init');

export const updateFileGenerationState = createAction(
  '[FileGeneration Page] Update State',
  props<{ restoredState: FileGenerationState }>()
);
export const resetState = createAction('[FileGeneration Page] Reset State');

export const loadFileGenerationSuccess = createAction(
  '[FileGeneration Page] Load FileGeneration Success',
  props<{ fileGeneration: FileGenerationEntity[] }>()
);
export const loadFileGenerationFailure = createAction(
  '[FileGeneration Page] Load FileGeneration Failure',
  props<{ error: string }>()
);
