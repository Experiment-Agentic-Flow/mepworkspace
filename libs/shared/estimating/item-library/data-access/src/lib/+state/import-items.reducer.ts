import { createReducer, on, Action, ActionReducer, INIT } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import { UploadFile } from '../models/upload-file.model';
import { Guid } from 'guid-typescript';

export const IMPORT_ITEMS_FEATURE_KEY = 'importItemLibrary';

export interface ImportItemsState {
  selectedFile: UploadFile;
}

export interface ImportItemsPartialState {
  readonly [IMPORT_ITEMS_FEATURE_KEY]: ImportItemsState;
}

export const initialImportItemsState: ImportItemsState = {
  selectedFile: undefined,
};

const reducer = createReducer(
  initialImportItemsState,
  on(ImportItemsActions.clearSelectedFile, (state) => ({
    ...state,
    selectedFile: undefined,
  })),
  on(ImportItemsActions.fileUploadInProgress, (state, { progressValue }) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: parseInt(progressValue),
    },
  })),
  on(ImportItemsActions.fileUploadCompleted, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: 100,
    },
  })),
  on(ImportItemsActions.uploadFile, (state, { file }) => ({
    ...state,
    selectedFile: {
      file,
      id: Guid.create().toString(),
      progressValue: 0,
    },
  }))
);

export function importItemsReducer(state: ImportItemsState | undefined, action: Action) {
  return reducer(state, action);
}
