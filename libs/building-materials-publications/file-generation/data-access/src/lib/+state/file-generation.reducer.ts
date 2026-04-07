import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as FileGenerationActions from './file-generation.actions';
import {
  FileGenerationEntity,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';

export const FILE_GENERATION_FEATURE_KEY = 'fileGeneration';

export interface FileGenerationState extends EntityState<FileGenerationEntity> {
  selectedId?: string | number;
  loaded: boolean;
  error?: string | null;
  publicationTypes: PublicationType[];
  manufacturers: Manufacturer[];
}

export interface FileGenerationPartialState {
  readonly [FILE_GENERATION_FEATURE_KEY]: FileGenerationState;
}

export const fileGenerationAdapter: EntityAdapter<FileGenerationEntity> = createEntityAdapter<FileGenerationEntity>();

export const initialFileGenerationState: FileGenerationState = fileGenerationAdapter.getInitialState({
  loaded: false,
  publicationTypes: null,
  manufacturers: null,
});

const reducer = createReducer(
  initialFileGenerationState,
  on(FileGenerationActions.fileGenerationInit, (state) => ({ ...state, loaded: false, error: null })),
  on(FileGenerationActions.loadFileGenerationSuccess, (state, { fileGeneration }) => ({
    ...fileGenerationAdapter.setAll(fileGeneration, state),
    loaded: true,
  })),
  on(FileGenerationActions.loadFileGenerationFailure, (state, { error }) => ({ ...state, error, loaded: false })),
  on(FileGenerationActions.updateFileGenerationState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(FileGenerationActions.resetState, (state) => ({ ...initialFileGenerationState })),

  on(FileGenerationActions.loadPublicationTypesSuccess, (state, { publicationTypes }) => ({
    ...state,
    publicationTypes,
  })),
  on(FileGenerationActions.loadPublicationTypesFailure, (state, { error }) => ({
    ...state,
    publicationTypes: [],
    error,
  })),

  on(FileGenerationActions.loadManufacturersSuccess, (state, { manufacturers }) => ({
    ...state,
    manufacturers,
  })),
  on(FileGenerationActions.loadManufacturersFailure, (state, { error }) => ({
    ...state,
    manufacturers: [],
    error,
  }))
);

export function fileGenerationReducer(state: FileGenerationState | undefined, action: Action) {
  return reducer(state, action);
}
