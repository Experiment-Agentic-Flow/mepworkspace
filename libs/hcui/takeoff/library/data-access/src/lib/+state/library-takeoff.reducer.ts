import { createReducer, on } from '@ngrx/store';
import { availableSizesLoaded } from './library-takeoff.actions';

export const LIBRARY_TAKEOFF_FEATURE_KEY = 'libraryTakeoff';

export interface LibraryTakeoffState {
  availableSizes: any[];
}

export const initialState: LibraryTakeoffState = {
  availableSizes: [],
};

export interface LibraryTakeoffPartialState {
  readonly [LIBRARY_TAKEOFF_FEATURE_KEY]: LibraryTakeoffState;
}

export const libraryTakeoffReducer = createReducer(
  initialState,
  on(availableSizesLoaded, (state, action) => ({
    ...state,
    availableSizes: [...action.sizes],
  }))
);
