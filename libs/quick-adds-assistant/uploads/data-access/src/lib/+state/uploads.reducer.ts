import { createReducer, on } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';
import { PaginatedUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

export const UPLOADS_FEATURE_KEY = 'uploads';

export interface UploadsState {
  isCsvUploading: boolean;
  lastLoadedAt: Date;
  uploads: PaginatedUploads;
}

export interface UploadsPartialState {
  readonly [UPLOADS_FEATURE_KEY]: UploadsState;
}

export const initialState: UploadsState = {
  isCsvUploading: false,
  lastLoadedAt: null,
  uploads: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
};

const emptyStateCopy: UploadsState = {
  isCsvUploading: false,
  lastLoadedAt: null,
  uploads: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
};

export const uploadsReducer = createReducer(
  initialState,
  on(UploadsActions.updateUploadsState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),

  on(UploadsActions.uploadCSVFile, (state) => ({
    ...state,
    isCsvUploading: true,
  })),
  on(UploadsActions.uploadCSVFileSuccess, (state, action) => ({
    ...state,
    isCsvUploading: false,
  })),
  on(UploadsActions.uploadCSVFileFailure, (state) => {
    return {
      ...state,
      isCsvUploading: false,
    };
  }),
  on(UploadsActions.resetState, () => {
    return emptyStateCopy;
  }),
  on(UploadsActions.loadUploads, (state) => {
    return {
      ...state,
      uploads: {
        ...state.uploads,
        loading: true,
      },
    };
  }),
  on(UploadsActions.loadUploadsSuccess, (state, action) => ({
    ...state,
    uploads: {
      ...action.uploads,
      loading: false,
    },
    lastLoadedAt: new Date(),
  })),
  on(UploadsActions.loadUploadsFailure, (state) => {
    return {
      ...state,
      uploads: {
        ...state.uploads,
        loading: false,
      },
    };
  })
);
