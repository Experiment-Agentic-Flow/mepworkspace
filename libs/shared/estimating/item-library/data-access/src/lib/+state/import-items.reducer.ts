import { createReducer, on, Action } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import { UploadFile } from '../models/upload-file.model';
import { Guid } from 'guid-typescript';
import { calculateTimeRemaining } from '@hcworkspace/shared/estimating/item-library/util';
import { ImportItemsStatus } from '../models/import-items-status.enum';

export const IMPORT_ITEMS_FEATURE_KEY = 'importItemLibrary';

export interface ImportItemsState {
  selectedFile: UploadFile;
  progressMultiplier: number;
}

export interface ImportItemsPartialState {
  readonly [IMPORT_ITEMS_FEATURE_KEY]: ImportItemsState;
}

export const initialImportItemsState: ImportItemsState = {
  selectedFile: undefined,
  progressMultiplier: 0,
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
  on(ImportItemsActions.startImport, (state, { file }) => ({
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
      // This scenario presents itself when on a slow network connection. The file is uploaded and we recieve the signalR message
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
    // The processing stage is currently divided into 3 steps:
    // 1. Extraction of data
    // 2. Post-processing of the extracted data
    // 3. Staging of the data
    // The current action provides an estimated time remaining for steps 1 and 2, but not for step 3, as that has its own action.
    // To compensate we can apply a multiplier based on which step we are approaching
    if (state.progressMultiplier === 0) {
      // Initially we start with a multipler of 3 as we have two further steps (weighted evenly for now)
      newState.progressMultiplier = 3;
    } else if (state.progressMultiplier === 3 && action.estimatedTimeRemaining <1) {
      // As we approach the end of step one we reduce the weighting by 1 for updates being sent by step 2
      newState.progressMultiplier = 2;
    }

    // Calculate the time remaining using the weighting.
    // Additionally at this point we can't have less than a minute as there is still the staging step to be completed, 
    // so we also maintain a minimum value of 1 * weighting value.
    //
    // Note: We still have a large jump on start of step 2 but this will be improved in a future ticket
    var timeRemaining = (action.estimatedTimeRemaining || 1) * newState.progressMultiplier;
    
    newState.selectedFile = {
      ...state.selectedFile,
      importStatus: ImportItemsStatus.collectionExtractionInProgress,
      estimatedTimeRemaining: timeRemaining,
    };

    return newState;
  }),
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
      importStatus: ImportItemsStatus.fileExtractionCompleted,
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
    newState.progressMultiplier = 0; // At this step we no longer need a multiplier as there are no further processing steps
    newState.selectedFile = {
      ...state.selectedFile,
      progressValue: action.estimatedTimeRemaining
        ? state.selectedFile.progressValue
        : state.selectedFile.progressValue + 2,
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
