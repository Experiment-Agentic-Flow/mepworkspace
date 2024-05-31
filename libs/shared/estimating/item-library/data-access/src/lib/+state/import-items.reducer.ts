import { createReducer, on, Action, ActionReducer, INIT } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import { UploadFile } from '../models/upload-file.model';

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
  on(ImportItemsActions.fileSelected, (state, { file, id }) => ({
    ...state,
    selectedFile: {
      file,
      id,
      progressValue: 0,
    },
  })),
  on(ImportItemsActions.uploadFileInProgress, (state, { progressValue }) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: parseInt(progressValue),
    },
  })),
  on(ImportItemsActions.uploadFileCompleted, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: 100,
    },
  }))
);

export function importItemsReducer(state: ImportItemsState | undefined, action: Action) {
  return reducer(state, action);
}

const clearStateActionTypes = [ImportItemsActions.fileUploadCancelled.type] as string[];
export const clearFeatureState = <T>(reducer: ActionReducer<T, Action>) => {
  return (state: T, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
    }
    return reducer(state, action);
  };
};
