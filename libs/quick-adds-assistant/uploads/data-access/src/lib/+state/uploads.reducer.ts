import { Action, createReducer } from '@ngrx/store';

export const UPLOADS_FEATURE_KEY = 'uploads';

export interface UploadsState {}

export interface UploadsPartialState {
  readonly [UPLOADS_FEATURE_KEY]: UploadsState;
}

export const initialState: UploadsState = {};

const uploadsReducer = createReducer(initialState);

export const reducer = (state: UploadsState | undefined, action: Action) => {
  const UploadsState = {};
  return uploadsReducer(UploadsState, action);
};
