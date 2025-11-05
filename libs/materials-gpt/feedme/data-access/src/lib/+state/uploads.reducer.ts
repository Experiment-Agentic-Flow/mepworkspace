import { createReducer, on } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import { PaginatedFileUploads } from '@hcworkspace/materials-gpt/feedme/model';

export const UPLOADS_FEATURE_KEY = 'uploads';

export interface UploadsState {
  areFilesUploading: boolean;
  areFilesUploaded: boolean;
  lastLoadedAt: Date;
  uploadingFileNames: string;
  successfulUploadsFileNames?: string;
  failedUploadsFileNames?: string;
  deleteFileName: string;
  reloadFileUploadsGrid: boolean;
  fileUploads: PaginatedFileUploads;
  failedToLoadUploads: boolean;
  failedToUploadFiles: boolean;
  isDeleted: boolean;
}

export interface UploadsPartialState {
  readonly [UPLOADS_FEATURE_KEY]: UploadsState;
}

export const initialState: UploadsState = {
  areFilesUploading: false,
  areFilesUploaded: false,
  lastLoadedAt: null,
  uploadingFileNames: null,
  successfulUploadsFileNames: null,
  failedUploadsFileNames: null,
  deleteFileName: null,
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
  failedToUploadFiles: false,
  isDeleted: false,
};

const emptyStateCopy: UploadsState = {
  areFilesUploading: false,
  areFilesUploaded: false,
  uploadingFileNames: null,
  successfulUploadsFileNames: null,
  failedUploadsFileNames: null,
  deleteFileName: null,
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
  failedToUploadFiles: false,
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
  on(UploadsActions.uploadFiles, (state, action) => ({
    ...state,
    areFilesUploading: true,
    uploadingFileNames:
      action.files.length === 1 ? action.files[0].name : `${action.files[0].name}, + ${action.files.length - 1}`,
    areFilesUploaded: false,
    failedToUploadFiles: false,
  })),
  on(UploadsActions.uploadFilesComplete, (state, { results }) => {
    const successful = results.filter((result) => result.success);
    const failed = results.filter((result) => !result.success);
    let successFileNames: string | undefined = undefined;
    let failedFileNames: string | undefined = undefined;
    if (successful.length === 1) {
      successFileNames = successful[0].fileName;
    } else if (successful.length > 1) {
      successFileNames = `${successful[0].fileName}, + ${successful.length - 1}`;
    }
    if (failed.length === 1) {
      failedFileNames = failed[0].fileName;
    } else if (failed.length > 1) {
      failedFileNames = `${failed[0].fileName}, + ${failed.length - 1}`;
    }
    return {
      ...state,
      areFilesUploading: false,
      areFilesUploaded: successful.length > 0,
      failedToUploadFiles: failed.length > 0,
      successfulUploadsFileNames: successFileNames,
      failedUploadsFileNames: failedFileNames,
    };
  }),
  on(UploadsActions.clearFileUploaded, (state) => {
    return {
      ...state,
      areFilesUploaded: false,
      successfulUploadsFileNames: null,
      failedUploadsFileNames: null,
      failedToUploadFiles: false,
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
      failedToUploadFiles: false,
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
      isDeleted: false,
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
    deleteFileName: action.fileName,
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
