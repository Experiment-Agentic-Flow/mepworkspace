import { Action, createReducer } from '@ngrx/store';

export const MANUFACTURERS_FEATURE_KEY = 'manufacturers';

export interface ManufacturersState {}

export interface ManufacturersPartialState {
  readonly [MANUFACTURERS_FEATURE_KEY]: ManufacturersState;
}

export const initialState: ManufacturersState = {};

const manufacturersReducer = createReducer(initialState);

export const reducer = (state: ManufacturersState | undefined, action: Action) => {
  const ManufacturersState = {};
  return manufacturersReducer(ManufacturersState, action);
};
