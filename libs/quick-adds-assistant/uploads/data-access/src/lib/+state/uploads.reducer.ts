import { createReducer, on } from '@ngrx/store';
import * as UploadsActions from './uploads.actions';

export const UPLOADS_FEATURE_KEY = 'uploads';

export interface UploadsState {
  isCsvUploading: boolean;
  lastLoadedAt: Date;
}

export interface UploadsPartialState {
  readonly [UPLOADS_FEATURE_KEY]: UploadsState;
}

export const initialState: UploadsState = {
  isCsvUploading: false,
  lastLoadedAt: null,
};

const emptyStateCopy: UploadsState = {
  isCsvUploading: false,
  lastLoadedAt: null,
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
  })
);
