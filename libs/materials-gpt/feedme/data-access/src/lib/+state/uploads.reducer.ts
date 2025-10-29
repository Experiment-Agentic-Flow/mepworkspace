import { createReducer, on } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import { PaginatedFileUploads } from '@hcworkspace/materials-gpt/feedme/model';

export const UPLOADS_FEATURE_KEY = 'uploads';

export interface UploadsState {
  isFileUploading: boolean;
  isFileUploaded: boolean;
  lastLoadedAt: Date;
  uploadingFileName: string;
  reloadFileUploadsGrid: boolean;
  fileUploads: PaginatedFileUploads;
  failedToLoadUploads: boolean;
  failedToUploadFile: boolean;
  isDeleted: boolean;
}

export interface UploadsPartialState {
  readonly [UPLOADS_FEATURE_KEY]: UploadsState;
}

export const initialState: UploadsState = {
  isFileUploading: false,
  isFileUploaded: false,
  lastLoadedAt: null,
  uploadingFileName: null,
  reloadFileUploadsGrid: false,
  fileUploads: {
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
  isDeleted: false,
};

const emptyStateCopy: UploadsState = {
  isFileUploading: false,
  isFileUploaded: false,
  uploadingFileName: null,
  lastLoadedAt: null,
  reloadFileUploadsGrid: false,
  fileUploads: {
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
  isDeleted: false,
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
    uploadingFileName: action.file.name,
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
      failedToUploadFile: false,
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
  on(UploadsActions.deleteFile, (state, action) => ({
    ...state,
    isDeleted: false,
    uploadingFileName: action.fileName,
  })),
  on(UploadsActions.deleteFileSuccess, (state) => ({
    ...state,
    isDeleted: true,
  })),
  on(UploadsActions.deleteFileFailure, (state) => {
    return {
      ...state,
      isDeleted: false,
    };
  }),
  on(UploadsActions.resetState, () => {
    return emptyStateCopy;
  })
);
