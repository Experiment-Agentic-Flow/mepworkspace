import { createReducer, on } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import { PaginatedFileUploads, PaginatedResultUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

export const UPLOADS_FEATURE_KEY = 'uploads';

export interface UploadsState {
  isFileUploading: boolean;
  isFileUploaded: boolean;
  lastLoadedAt: Date;
  selectedFileName: string;
  reloadFileUploadsGrid: boolean;
  reloadResultUploadsGrid: boolean;
  fileUploads: PaginatedFileUploads;
  resultUploads: PaginatedResultUploads;
  failedToLoadUploads: boolean;
  failedToUploadFile: boolean;
  isResumed: boolean;
  isPaused: boolean;
  isCancelled: boolean;
  selectedResultUploadIds: string[];
  analyticsDownloadUrl: string;
  analyticsGeneratingInProgress: boolean;
  selectionCleared: boolean;
  isDeletedFromTrainingData: boolean;
  isDeletedFromTrainingDataFailed: boolean;
}

export interface UploadsPartialState {
  readonly [UPLOADS_FEATURE_KEY]: UploadsState;
}

export const initialState: UploadsState = {
  isFileUploading: false,
  isFileUploaded: false,
  lastLoadedAt: null,
  selectedFileName: null,
  reloadFileUploadsGrid: false,
  reloadResultUploadsGrid: false,
  fileUploads: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  resultUploads: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  failedToLoadUploads: false,
  failedToUploadFile: false,
  isResumed: false,
  isPaused: false,
  isCancelled: false,
  selectedResultUploadIds: [],
  analyticsDownloadUrl: null,
  analyticsGeneratingInProgress: false,
  selectionCleared: false,
  isDeletedFromTrainingData: false,
  isDeletedFromTrainingDataFailed: false,
};

const emptyStateCopy: UploadsState = {
  isFileUploading: false,
  isFileUploaded: false,
  selectedFileName: null,
  lastLoadedAt: null,
  reloadFileUploadsGrid: false,
  reloadResultUploadsGrid: false,
  fileUploads: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  resultUploads: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  failedToLoadUploads: false,
  failedToUploadFile: false,
  isResumed: false,
  isPaused: false,
  isCancelled: false,
  selectedResultUploadIds: [],
  analyticsDownloadUrl: null,
  analyticsGeneratingInProgress: false,
  selectionCleared: false,
  isDeletedFromTrainingData: false,
  isDeletedFromTrainingDataFailed: false,
};

const emptyPaginatedState = {
  items: [],
  itemCount: null,
  totalPages: null,
  totalItems: null,
  pageNumber: null,
  pageSize: null,
  loading: false,
};

export const uploadsReducer = createReducer(
  initialState,
  on(UploadsActions.updateUploadsState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(UploadsActions.uploadFile, (state, action) => ({
    ...state,
    isFileUploading: true,
    selectedFileName: action.file.name,
    isFileUploaded: false,
    failedToUploadFile: false,
  })),
  on(UploadsActions.uploadFileSuccess, (state) => ({
    ...state,
    isFileUploading: false,
    isFileUploaded: true,
  })),
  on(UploadsActions.uploadFileFailure, (state) => {
    return {
      ...state,
      isFileUploading: false,
      isFileUploaded: false,
      failedToUploadFile: true,
    };
  }),
  on(UploadsActions.clearFileUploaded, (state) => {
    return {
      ...state,
      isFileUploaded: false,
    };
  }),
  on(UploadsActions.loadFileUploads, (state) => {
    return {
      ...state,
      fileUploads: {
        ...state.fileUploads,
        loading: true,
      },
      failedToLoadUploads: false,
      failedToUploadCSVFile: false,
      isResumed: false,
      isPaused: false,
      isCancelled: false,
      selectionCleared: false,
      isDeletedFromTrainingData: false,
      isDeletedFromTrainingDataFailed: false,
    };
  }),
  on(UploadsActions.loadFileUploadsSuccess, (state, action) => ({
    ...state,
    fileUploads: {
      ...action.uploads,
      loading: false,
    },
    lastLoadedAt: !state.lastLoadedAt || action.uploads?.pageNumber === 1 ? new Date() : state.lastLoadedAt,
  })),
  on(UploadsActions.loadFileUploadsFailure, (state) => {
    return {
      ...state,
      fileUploads: emptyPaginatedState,
      failedToLoadUploads: true,
    };
  }),
  on(UploadsActions.clearFileUploads, (state) => {
    return {
      ...state,
      fileUploads: emptyPaginatedState,
    };
  }),
  on(UploadsActions.reloadFileUploadsGrid, (state) => {
    return {
      ...state,
      reloadFileUploadsGrid: true,
    };
  }),
  on(UploadsActions.resetReloadFileUploads, (state) => {
    return {
      ...state,
      reloadFileUploadsGrid: false,
    };
  }),
  on(UploadsActions.reloadResultUploadsGrid, (state) => {
    return {
      ...state,
      reloadResultUploadsGrid: true,
    };
  }),
  on(UploadsActions.resetReloadResultUploads, (state) => {
    return {
      ...state,
      reloadResultUploadsGrid: false,
    };
  }),
  on(UploadsActions.clearResultUploads, (state) => {
    return {
      ...state,
      resultUploads: emptyPaginatedState,
    };
  }),
  on(UploadsActions.resetState, () => {
    return emptyStateCopy;
  }),
  on(UploadsActions.pauseFileUpload, (state, action) => ({
    ...state,
    selectedFileName: action.fileName,
    isPaused: false,
  })),
  on(UploadsActions.pauseFileUploadSuccess, (state) => ({
    ...state,
    isPaused: true,
  })),
  on(UploadsActions.pauseFileUploadFailure, (state) => {
    return {
      ...state,
      isPaused: false,
    };
  }),
  on(UploadsActions.resumeFileUpload, (state) => ({
    ...state,
    isResumed: false,
  })),
  on(UploadsActions.resumeFileUploadSuccess, (state) => ({
    ...state,
    isResumed: true,
  })),
  on(UploadsActions.resumeFileUploadFailure, (state) => {
    return {
      ...state,
      isResumed: false,
    };
  }),
  on(UploadsActions.cancelFileUpload, (state, action) => ({
    ...state,
    isCancelled: false,
    selectedFileName: action.fileName,
  })),
  on(UploadsActions.cancelFileUploadSuccess, (state) => ({
    ...state,
    isCancelled: true,
  })),
  on(UploadsActions.cancelFileUploadFailure, (state) => {
    return {
      ...state,
      isCancelled: false,
    };
  }),
  on(UploadsActions.uploadResult, (state, action) => ({
    ...state,
    isFileUploading: true,
    selectedFileName:
      action.files.length === 1 ? action.files[0].name : `${action.files[0].name}, + ${action.files.length - 1}`,
    isFileUploaded: false,
    failedToUploadFile: false,
  })),
  on(UploadsActions.uploadResultSuccess, (state) => ({
    ...state,
    isFileUploading: false,
    isFileUploaded: true,
  })),
  on(UploadsActions.uploadResultFailure, (state) => {
    return {
      ...state,
      isFileUploading: false,
      isFileUploaded: false,
      failedToUploadFile: true,
    };
  }),
  on(UploadsActions.loadResultUploads, (state) => {
    return {
      ...state,
      resultUploads: {
        ...state.resultUploads,
        loading: true,
      },
      failedToLoadUploads: false,
      failedToUploadCSVFile: false,
      isCancelled: false,
      selectionCleared: false,
      isDeletedFromTrainingData: false,
      isDeletedFromTrainingDataFailed: false,
    };
  }),
  on(UploadsActions.loadResultUploadsSuccess, (state, action) => ({
    ...state,
    resultUploads: {
      ...action.uploads,
      loading: false,
    },
    lastLoadedAt: !state.lastLoadedAt || action.uploads?.pageNumber === 1 ? new Date() : state.lastLoadedAt,
  })),
  on(UploadsActions.loadResultUploadsFailure, (state) => {
    return {
      ...state,
      resultUploads: emptyPaginatedState,
      failedToLoadUploads: true,
    };
  }),
  on(UploadsActions.cancelResultUpload, (state, action) => ({
    ...state,
    isCancelled: false,
    selectedFileName: action.fileName,
  })),
  on(UploadsActions.cancelResultUploadSuccess, (state) => ({
    ...state,
    isCancelled: true,
  })),
  on(UploadsActions.cancelResultUploadFailure, (state) => {
    return {
      ...state,
      isCancelled: false,
    };
  }),
  on(UploadsActions.selectedResultUploadIds, (state, { resultUploadIds }) => ({
    ...state,
    selectedResultUploadIds: Array.from(new Set([...resultUploadIds])),
    selectionCleared: false,
  })),
  on(UploadsActions.clearSelectedResultUploads, (state) => ({
    ...state,
    selectedResultUploadIds: [],
    selectionCleared: true,
  })),
  on(UploadsActions.generateAnalyticsReport, (state) => ({
    ...state,
    analyticsGeneratingInProgress: true,
  })),
  on(UploadsActions.generateAnalyticsReportSuccess, (state, { downloadUrl }) => ({
    ...state,
    analyticsDownloadUrl: downloadUrl,
    analyticsGeneratingInProgress: false,
  })),
  on(UploadsActions.generateAnalyticsReportFailure, (state) => ({
    ...state,
    analyticsGeneratingInProgress: false,
  })),
  on(UploadsActions.clearAnalyticsReportDownloadUrl, (state) => ({
    ...state,
    analyticsDownloadUrl: null,
  })),
  on(UploadsActions.deleteFromTrainingData, (state, action) => ({
    ...state,
    isDeletedFromTrainingData: false,
    selectedFileName: action.reportName,
    isDeletedFromTrainingDataFailed: false,
  })),
  on(UploadsActions.deleteFromTrainingDataSuccess, (state) => ({
    ...state,
    isDeletedFromTrainingData: true,
  })),
  on(UploadsActions.deleteFromTrainingDataFailure, (state) => ({
    ...state,
    isDeletedFromTrainingDataFailed: true,
  }))
);
