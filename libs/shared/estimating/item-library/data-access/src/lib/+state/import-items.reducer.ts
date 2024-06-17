import { createReducer, on, Action } from '@ngrx/store';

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
  on(ImportItemsActions.startImport, (state, { file }) => ({
    ...state,
    selectedFile: {
      file,
      id: Guid.create().toString(),
      progressValue: 0,
      estimatedTimeRemaining: undefined,
      uploadStartTime: new Date().getTime(),
    },
  })),
  on(ImportItemsActions.fileUploadProgressChanged, (state, action) => {
    return {
      ...state,
      selectedFile: {
        ...state.selectedFile,
        progressValue: Math.round((action.event.loadedBytes / action.bytesTotal) * 100),
        estimatedTimeRemaining: onUploadProgressChanged(
          action.event.loadedBytes,
          action.bytesTotal,
          state.selectedFile.uploadStartTime
        ),
      },
    };
  }),
  on(ImportItemsActions.fileUploadCompleted, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: 100,
      estimatedTimeRemaining: 0,
    },
  }))
);

export function onUploadProgressChanged(loadedBytes: number, bytesTotal: number, uploadStartTime: number) {
  if (!uploadStartTime) {
    uploadStartTime = new Date().getTime();
  }

  const currentTime = new Date().getTime();
  const timeElapsed = (currentTime - uploadStartTime) / 1000; // in seconds
  const uploadSpeed = loadedBytes / timeElapsed; // Bytes per second

  const bytesRemaining = bytesTotal - loadedBytes;
  const timeRemaining = bytesRemaining / uploadSpeed; // in seconds

  const timeRemainingInMinutes = Math.round(timeRemaining / 60);

  return timeRemainingInMinutes;
}

export function importItemsReducer(state: ImportItemsState | undefined, action: Action) {
  return reducer(state, action);
}
