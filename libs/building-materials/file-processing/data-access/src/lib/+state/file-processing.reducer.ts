import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as FileProcessingActions from './file-processing.actions';
import { FileProcessingEntity } from './file-processing.models';

export const FILE_PROCESSING_FEATURE_KEY = 'fileProcessing';

export interface FileProcessingState extends EntityState<FileProcessingEntity> {
  selectedId?: string | number; // which FileProcessing record has been selected
  loaded: boolean; // has the FileProcessing list been loaded
  error?: string | null; // last known error (if any)
}

export interface FileProcessingPartialState {
  readonly [FILE_PROCESSING_FEATURE_KEY]: FileProcessingState;
}

export const fileProcessingAdapter: EntityAdapter<FileProcessingEntity> = createEntityAdapter<FileProcessingEntity>();

export const initialFileProcessingState: FileProcessingState = fileProcessingAdapter.getInitialState({
  // set initial required properties
  loaded: false,
});

const reducer = createReducer(
  initialFileProcessingState,
  on(FileProcessingActions.initFileProcessing, (state) => ({ ...state, loaded: false, error: null })),
  on(FileProcessingActions.loadFileProcessingSuccess, (state, { fileProcessing }) => ({
    ...fileProcessingAdapter.setAll(fileProcessing, state),
    loaded: true,
  })),
  on(FileProcessingActions.loadFileProcessingFailure, (state, { error }) => ({ ...state, error, loaded: false })),
  on(FileProcessingActions.resetState, (state) => ({ ...initialFileProcessingState }))
);

export function fileProcessingReducer(state: FileProcessingState | undefined, action: Action) {
  return reducer(state, action);
}
