import { createReducer, on } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import { PaginatedUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

export const UPLOADS_FEATURE_KEY = 'uploads';

export interface UploadsState {
  isCsvUploading: boolean;
  isCsvUploaded: boolean;
  lastLoadedAt: Date;
  uploadingFileName: string;
  reloadUploads: boolean;
  uploads: PaginatedUploads;
  failedToLoadUploads: boolean;
  failedToUploadCSVFile: boolean;
  isResumed: boolean;
  isPaused: boolean;
  isCancelled: boolean;
}

export interface UploadsPartialState {
  readonly [UPLOADS_FEATURE_KEY]: UploadsState;
}

export const initialState: UploadsState = {
  isCsvUploading: false,
  isCsvUploaded: false,
  lastLoadedAt: null,
  uploadingFileName: null,
  reloadUploads: false,
  uploads: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  failedToLoadUploads: false,
  failedToUploadCSVFile: false,
  isResumed: false,
  isPaused: false,
  isCancelled: false,
};

const emptyStateCopy: UploadsState = {
  isCsvUploading: false,
  isCsvUploaded: false,
  uploadingFileName: null,
  lastLoadedAt: null,
  reloadUploads: false,
  uploads: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  failedToLoadUploads: false,
  failedToUploadCSVFile: false,
  isResumed: false,
  isPaused: false,
  isCancelled: false,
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
  on(UploadsActions.uploadCSVFile, (state, action) => ({
    ...state,
    isCsvUploading: true,
    uploadingFileName: action.file.name,
    isCsvUploaded: false,
    failedToUploadCSVFile: false,
  })),
  on(UploadsActions.uploadCSVFileSuccess, (state) => ({
    ...state,
    isCsvUploading: false,
    isCsvUploaded: true,
  })),
  on(UploadsActions.uploadCSVFileFailure, (state) => {
    return {
      ...state,
      isCsvUploading: false,
      isCsvUploaded: false,
      failedToUploadCSVFile: true,
    };
  }),
  on(UploadsActions.clearCSVUploaded, (state) => {
    return {
      ...state,
      isCsvUploaded: false,
    };
  }),
  on(UploadsActions.loadUploads, (state) => {
    return {
      ...state,
      uploads: {
        ...state.uploads,
        loading: true,
      },
      failedToLoadUploads: false,
      failedToUploadCSVFile: false,
      isResumed: false,
      isPaused: false,
      isCancelled: false,
    };
  }),
  on(UploadsActions.loadUploadsSuccess, (state, action) => ({
    ...state,
    uploads: {
      ...action.uploads,
      loading: false,
    },
    lastLoadedAt: !state.lastLoadedAt || action.uploads?.pageNumber === 1 ? new Date() : state.lastLoadedAt,
  })),
  on(UploadsActions.loadUploadsFailure, (state) => {
    return {
      ...state,
      uploads: emptyPaginatedState,
      failedToLoadUploads: true,
    };
  }),
  on(UploadsActions.clearUploads, (state) => {
    return {
      ...state,
      uploads: emptyPaginatedState,
    };
  }),
  on(UploadsActions.reloadUploads, (state) => {
    return {
      ...state,
      reloadUploads: true,
    };
  }),
  on(UploadsActions.resetReloadUploads, (state) => {
    return {
      ...state,
      reloadUploads: false,
    };
  }),
  on(UploadsActions.resetState, () => {
    return emptyStateCopy;
  }),
  on(UploadsActions.pause, (state, action) => ({
    ...state,
    uploadingFileName: action.fileName,
    isPaused: false,
  })),
  on(UploadsActions.pauseSuccess, (state) => ({
    ...state,
    isPaused: true,
  })),
  on(UploadsActions.pauseFailure, (state) => {
    return {
      ...state,
      isPaused: false,
    };
  }),
  on(UploadsActions.resume, (state) => ({
    ...state,
    isResumed: false,
  })),
  on(UploadsActions.resumeSuccess, (state) => ({
    ...state,
    isResumed: true,
  })),
  on(UploadsActions.resumeFailure, (state) => {
    return {
      ...state,
      isResumed: false,
    };
  }),
  on(UploadsActions.cancel, (state, action) => ({
    ...state,
    isCancelled: false,
    uploadingFileName: action.fileName,
  })),
  on(UploadsActions.cancelSuccess, (state) => ({
    ...state,
    isCancelled: true,
  })),
  on(UploadsActions.cancelFailure, (state) => {
    return {
      ...state,
      isCancelled: false,
    };
  })
);
