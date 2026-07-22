import { createReducer, on } from '@ngrx/store';
import { ManufacturersData } from '@hcworkspace/vendorweb3d/manufacturers/model';
import * as manufacturersActions from './manufacturers.actions';

export const MANUFACTURERS_FEATURE_KEY = 'manufacturers';

export interface ManufacturersState {
  manufacturersData: ManufacturersData;
  loading: boolean;
}

export interface ManufacturersPartialState {
  readonly [MANUFACTURERS_FEATURE_KEY]: ManufacturersState;
}

export const initialState: ManufacturersState = {
  manufacturersData: {
    itemCount: null,
    totalPages: null,
    totalItems: null,
    items: [],
    pageNumber: null,
    pageSize: null,
  },
  loading: false,
};

const emptyStateCopy: ManufacturersState = {
  manufacturersData: {
    itemCount: null,
    totalPages: null,
    totalItems: null,
    items: [],
    pageNumber: null,
    pageSize: null,
  },
  loading: false,
};

export const manufacturersReducer = createReducer(
  initialState,
  on(manufacturersActions.updateManufecturersState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(manufacturersActions.loadManufacturers, (state) => {
    return {
      ...state,
      loading: true,
    };
  }),

  on(manufacturersActions.loadManufacturersSuccess, (state, { manufacturersData }) => {
    return {
      ...state,
      loading: false,
      manufacturersData,
    };
  }),

  on(manufacturersActions.loadManufacturersFailure, (state) => {
    return {
      ...state,
      loading: false,
    };
  }),
  on(manufacturersActions.resetState, () => {
    return emptyStateCopy;
  })
);
