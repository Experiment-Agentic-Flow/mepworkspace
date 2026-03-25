import { createAction, props } from '@ngrx/store';
import { FileGenerationState } from './file-generation.reducer';
import {
  FileGenerationEntity,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';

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

export const loadPublicationTypes = createAction('[FileGeneration Page] Load Publication Types');
export const loadPublicationTypesSuccess = createAction(
  '[FileGeneration Page] Load Publication Types Success',
  props<{ publicationTypes: PublicationType[] }>()
);
export const loadPublicationTypesFailure = createAction(
  '[FileGeneration Page] Load Publication Types Failure',
  props<{ error: string }>()
);
