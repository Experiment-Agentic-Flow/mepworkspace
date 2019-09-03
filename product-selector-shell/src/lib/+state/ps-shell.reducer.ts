/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Manufacturer } from '@contentselectorworkspacenew/shared/data-access-msds';
import {
  createFeatureSelector,
  createSelector,
  createReducer,
  on,
  Action
} from '@ngrx/store';
import * as PSActions from './ps-shell.actions';

// -------------------------------ERROR--------------------------------------------
export interface ErrorState {
  error: any;
}

// -------------------------------TRIMBLE ID--------------------------------------------
export interface TrimbleIdState {
  trimbleId: string;
}
export const getTrimbleIdState = createFeatureSelector<TrimbleIdState>(
  'TrimbleId'
);

export const initialTrimbleIdState: TrimbleIdState = {
  trimbleId: ''
};

export const getTrimbleId = createSelector(
  getTrimbleIdState,
  (state: TrimbleIdState) => state.trimbleId
);

const trimbleIdReducer = createReducer(
  initialTrimbleIdState,
  on(
    PSActions.foundTrimbleId,
    (state, { trimbleId }): TrimbleIdState => ({
      ...state,
      trimbleId
    })
  )
);
export function reducerTrimbleId(
  state: TrimbleIdState | undefined,
  action: Action
): TrimbleIdState {
  return trimbleIdReducer(state, action);
}

// -------------------------------FILTERS--------------------------------------------
export interface FiltersState {
  categories: string[];
  manufacturers: Manufacturer[];
  diameters: number[];

  selectedCategory: string;
  selectedManufacturers: string[]; // IDs
  selectedDiameter: number;
}

export const initialFiltersState: FiltersState = {
  categories: [],
  manufacturers: [],
  diameters: [],

  selectedCategory: undefined,
  selectedManufacturers: undefined,
  selectedDiameter: undefined
};

const filtersReducer = createReducer(
  initialFiltersState,
  on(
    PSActions.changeCategory,
    (state, { newCategory }): FiltersState => ({
      ...state,
      selectedCategory: newCategory ? newCategory : state.selectedCategory
    })
  ),
  on(
    PSActions.changeManufacturers,
    (state, { newManufacturers }): FiltersState => ({
      ...state,
      selectedManufacturers: newManufacturers
        ? newManufacturers
        : state.selectedManufacturers
    })
  ),
  on(
    PSActions.changeDiameter,
    (state, { newDiameter }): FiltersState => ({
      ...state,
      selectedDiameter: newDiameter ? newDiameter : state.selectedDiameter
    })
  )
);

export function reducerFilters(
  state: FiltersState | undefined,
  action: Action
): FiltersState {
  return filtersReducer(state, action);
}
// -------------------------------PRODUCTS--------------------------------------------
