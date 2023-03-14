import { createReducer, on } from '@ngrx/store';
import { availableSizesLoaded, sizeSelected } from './library-takeoff.actions';

export const LIBRARY_TAKEOFF_FEATURE_KEY = 'libraryTakeoff';

export interface LibraryTakeoffState {
  material: string | undefined;
  itemSize: string | undefined;
  availableSizes: any[];
}

export const initialState: LibraryTakeoffState = {
  material: undefined,
  itemSize: undefined,
  availableSizes: [],
};

export interface LibraryTakeoffPartialState {
  readonly [LIBRARY_TAKEOFF_FEATURE_KEY]: LibraryTakeoffState;
}

export const libraryTakeoffReducer = createReducer(
  initialState,
  on(sizeSelected, (state, action) => ({
    ...state,
    itemSize: action.size,
  })),
  on(availableSizesLoaded, (state, action) => ({
    ...state,
    availableSizes: [...action.sizes],
    itemSize: action.sizes.length === 1 ? action.sizes[0] : undefined,
  }))
);
