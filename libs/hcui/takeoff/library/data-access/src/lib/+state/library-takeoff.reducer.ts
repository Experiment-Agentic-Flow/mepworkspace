import { createReducer, on } from '@ngrx/store';
import * as LibraryTakeoffAction from './library-takeoff.actions';

export const LIBRARY_TAKEOFF_FEATURE_KEY = 'libraryTakeoff';

export interface LibraryTakeoffState {
  contentCatalog: string | undefined;
  material: string | undefined;
  itemSize: string | undefined;
  availableSizes: any[];
}

export const initialState: LibraryTakeoffState = {
  contentCatalog: undefined,
  material: undefined,
  itemSize: undefined,
  availableSizes: [],
};

export interface LibraryTakeoffPartialState {
  readonly [LIBRARY_TAKEOFF_FEATURE_KEY]: LibraryTakeoffState;
}

export const libraryTakeoffReducer = createReducer(
  initialState,
  on(LibraryTakeoffAction.contentSelected, (state, action) => ({
    ...state,
    contentCatalog: action.catalog,
  })),
  on(LibraryTakeoffAction.sizeSelected, (state, action) => ({
    ...state,
    itemSize: action.size,
  })),
  on(LibraryTakeoffAction.availableSizesLoaded, (state, action) => ({
    ...state,
    availableSizes: [...action.sizes],
    itemSize: action.sizes.length === 1 ? action.sizes[0] : undefined,
  }))
);
