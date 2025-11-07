import { createReducer, on } from '@ngrx/store';
import * as DataAccessActions from './actions';

export const FABUI_FEATURE_KEY = 'fabuiDataAccess';

export interface DataAccessState {
  sampleStrings: string[];
  error: any;
}

export const initialState: DataAccessState = {
  sampleStrings: [],
  error: null,
};

export const dataAccessReducer = createReducer(
  initialState,
  on(DataAccessActions.getSampleStringsSuccess, (state, { strings }) => ({
    ...state,
    sampleStrings: strings,
    error: null,
  })),
  on(DataAccessActions.getSampleStringsFailure, (state, { error }) => ({
    ...state,
    error,
  }))
);
