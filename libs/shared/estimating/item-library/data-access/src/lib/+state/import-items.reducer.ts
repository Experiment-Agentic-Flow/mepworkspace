import { createReducer, on, Action } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import { UploadFile } from '../models/upload-file.model';
import { Guid } from 'guid-typescript';
import { calculateTimeRemaining } from '@hcworkspace/shared/estimating/item-library/util';
import { ImportItemsStatus } from '../models/import-items-status.enum';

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
  on(ImportItemsActions.retryImport, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: 1,
      estimatedTimeRemaining: undefined,
      uploadStartTime: new Date().getTime(),
      importStatus: undefined,
      hasError: false
    },
  })),
  on(ImportItemsActions.startImport, (state, { file }) => ({
    ...state,
    selectedFile: {
      file,
      id: Guid.create().toString(),
      progressValue: 1,
      estimatedTimeRemaining: undefined,
      uploadStartTime: new Date().getTime(),
      importStatus: undefined,
      hasError: false
    },
  })),
  on(ImportItemsActions.startImportFailed, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      hasError: true
    },
  })),
  on(ImportItemsActions.awaitingFileUpload, (state, _) => {
    return {
      ...state,
      selectedFile: {
        ...state.selectedFile,
        progressValue: 3,
      },
    };
  }),
  on(ImportItemsActions.fileUploadProgressChanged, (state, action) => {
    return {
      ...state,
      selectedFile: {
        ...state.selectedFile,
        progressValue: Math.round((action.loadedBytes / action.bytesTotal) * 100),
        estimatedTimeRemaining: calculateTimeRemaining(
          action.loadedBytes,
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
      progressValue: 0, // reset progress to 0
      estimatedTimeRemaining: undefined,
      importStatus: ImportItemsStatus.fileUploadCompleted,
    },
  })),
  on(ImportItemsActions.fileExtractionInProgress, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: 5,
      importStatus: ImportItemsStatus.fileExtractionInProgress,
    },
  })),
  on(ImportItemsActions.collectionExtracted, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: state.selectedFile.progressValue + 5,
    },
  })),
  on(ImportItemsActions.fileExtractionCompleted, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: state.selectedFile.progressValue + 5,
      importStatus: ImportItemsStatus.fileExtractionCompleted,
    },
  })),
);

export function importItemsReducer(state: ImportItemsState | undefined, action: Action) {
  return reducer(state, action);
}
