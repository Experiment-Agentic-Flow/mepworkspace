import { createReducer, on } from '@ngrx/store';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import * as cloneDeep from 'lodash/cloneDeep';

export const LIBRARY_TAKEOFF_FEATURE_KEY = 'libraryTakeoff';

export interface LibraryTakeoffState {
  contentCatalog: string | undefined;
  itemSize: string | undefined;
  installationType: string | undefined;
  availableSizes: ContentItemSize[];
}

export const initialState: LibraryTakeoffState = {
  contentCatalog: undefined,
  itemSize: undefined,
  installationType: undefined,
  availableSizes: [],
};

export interface LibraryTakeoffPartialState {
  readonly [LIBRARY_TAKEOFF_FEATURE_KEY]: LibraryTakeoffState;
}

export const libraryTakeoffReducer = createReducer(
  initialState,
  on(
    LibraryTakeoffAction.contentSelected, 
    LibraryTakeoffAction.takeoffLibraryContent,
    LibraryTakeoffAction.takeoffRecommendedLibraryContent, (state, action) => ({
      ...state,
      contentCatalog: action.catalog,
    }
  )),

  on(LibraryTakeoffAction.contentDetailsLoaded, (state, action) => {
    let availableSizes = [];
    if (action.content.availableSizes?.length > 0) {
      availableSizes = cloneDeep(action.content.availableSizes);
    } else if (!!action.content.size?.trim()) {
      availableSizes = [
        { size: action.content.size, laborHours: action.content.laborHours, unitPrice: action.content.unitPrice },
      ];
    }

    return {
      ...state,
      availableSizes: availableSizes,
      itemSize: availableSizes.length === 1 ? availableSizes[0].size : undefined,
      installationType: action.content.installationType,
    };
  }),
  on(LibraryTakeoffAction.sizeSelected, (state, action) => ({
    ...state,
    itemSize: action.size,
  }))
);
