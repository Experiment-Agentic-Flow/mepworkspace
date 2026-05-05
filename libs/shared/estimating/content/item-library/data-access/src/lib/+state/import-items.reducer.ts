import { createReducer, on, Action } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import { UploadFile } from '../models/upload-file.model';
import { Guid } from 'guid-typescript';
import { calculateTimeRemaining } from '@hcworkspace/shared/estimating/content/item-library/util';
import { ImportItemsStatus } from '../models/import-items-status.enum';

export const IMPORT_ITEMS_FEATURE_KEY = 'importItemLibrary';

export interface ImportItemsState {
  selectedFile: UploadFile;
  columnMappings?: Record<string, string>;
}

export interface ImportItemsPartialState {
  readonly [IMPORT_ITEMS_FEATURE_KEY]: ImportItemsState;
}

export const initialImportItemsState: ImportItemsState = {
  selectedFile: undefined,
  columnMappings: undefined,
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
      id: Guid.create().toString(),
      progressValue: 1,
      estimatedTimeRemaining: undefined,
      uploadStartTime: new Date().getTime(),
      importStatus: undefined,
      hasError: false,
    },
  })),
  on(ImportItemsActions.startImport, (state, { file, columnMappings }) => ({
    ...state,
    selectedFile: {
      file,
      id: Guid.create().toString(),
      progressValue: 1,
      estimatedTimeRemaining: undefined,
      uploadStartTime: new Date().getTime(),
      importStatus: ImportItemsStatus.awaitingFileUpload,
      hasError: false,
    },
    columnMappings: columnMappings,
  })),
  on(ImportItemsActions.startImportFailed, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      hasError: true,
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
    if (state.selectedFile.importStatus >= ImportItemsStatus.fileUploadCompleted) {
      // We're in processing phase, ignore any delayed file upload progress changes
      // This scenario presents itself when on a slow network connection. The file is uploaded and we receive the signalR message
      // from the service that we have consumed the file which is then followed the local azure client providing a final progress change event
      // even though the file was confirmed as being uploaded already.
      return state;
    }

    const progressValue = Math.round((action.loadedBytes / action.bytesTotal) * 100);
    if (progressValue > 100) {
      // This is a safeguard for when the progress value exceeds 100%.
      return state;
    }

    return {
      ...state,
      selectedFile: {
        ...state.selectedFile,
        progressValue: progressValue,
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
      progressValue: 100,
      estimatedTimeRemaining: undefined,
      importStatus: ImportItemsStatus.fileUploadCompleted,
    },
  })),
  on(ImportItemsActions.fileUploadFailed, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      hasError: true,
    },
  })),
  on(ImportItemsActions.fileExtractionInProgress, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: 0,
      importStatus: ImportItemsStatus.fileExtractionInProgress,
    },
  })),
  on(ImportItemsActions.importHubConnectionLost, (state) => {
    if (state.selectedFile.importStatus >= ImportItemsStatus.fileUploadCompleted) {
      // We're in processing phase no need to error, we can wait for connection to be restored
      return state;
    }
    return {
      ...state,
      selectedFile: {
        ...state.selectedFile,
        hasError: true,
      },
    };
  }),
  on(ImportItemsActions.collectionExtractionInProgress, (state, action) => {
    var newState = { ...state };

    newState.selectedFile = {
      ...state.selectedFile,
      importStatus: ImportItemsStatus.collectionExtractionInProgress,
      estimatedTimeRemaining: action.estimatedTimeRemaining,
      progressValue: action.progressValue > 100 ? 100 : action.progressValue, // Ensure progressValue does not exceed 100%
    };

    return newState;
  }),
  on(ImportItemsActions.fileExtractionCompleted, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      importStatus: ImportItemsStatus.fileExtractionCompleted,
      estimatedTimeRemaining: undefined,
      progressValue: 100,
    },
  })),
  on(ImportItemsActions.fileExtractionFailed, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      importStatus: ImportItemsStatus.fileExtractionFailed,
      hasError: true,
    },
  })),
  on(ImportItemsActions.dataStagingInProgress, (state, action) => {
    var newState = { ...state };
    newState.selectedFile = {
      ...state.selectedFile,
      progressValue: action.progressValue > 100 ? 100 : action.progressValue, // Ensure progressValue does not exceed 100%,
      importStatus: ImportItemsStatus.dataStagingInProgress,
      estimatedTimeRemaining: action.estimatedTimeRemaining,
    };

    return newState;
  }),
  on(ImportItemsActions.dataStagingFailed, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      hasError: true,
      importStatus: ImportItemsStatus.dataStagingFailed,
    },
  })),
  on(ImportItemsActions.dataStaged, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      progressValue: 100,
      importStatus: ImportItemsStatus.dataStaged,
    },
  })),
  on(ImportItemsActions.confirmImport, ImportItemsActions.confirmingImport, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      importStatus: ImportItemsStatus.confirmingImport,
    },
  })),
  on(ImportItemsActions.confirmingImportFailed, ImportItemsActions.confirmImportFailed, (state) => ({
    ...state,
    selectedFile: undefined,
  })),
  on(ImportItemsActions.importCompletedSuccess, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      importStatus: ImportItemsStatus.importSuccess,
    },
  })),
  on(ImportItemsActions.dataAlreadyExtracted, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      importStatus: ImportItemsStatus.dataAlreadyExtracted,
      hasError: true,
    },
  })),
  on(ImportItemsActions.importCancelRequested, (state) => ({
    ...state,
    selectedFile: {
      ...state.selectedFile,
      importStatus: ImportItemsStatus.importCancelling,
    },
  }))
);

export function importItemsReducer(state: ImportItemsState | undefined, action: Action) {
  return reducer(state, action);
}
