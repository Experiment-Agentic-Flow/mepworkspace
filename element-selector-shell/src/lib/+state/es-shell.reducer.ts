import {
  Action,
  createReducer,
  on,
  createFeatureSelector,
  createSelector
} from '@ngrx/store';
import * as ESActions from './es-shell.actions';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';

export interface PLState {
  manufacturers: FilterItem[];
  productLines: FilterItem[];
}

export interface FiltersState {
  discipline: string;
  fitting: string;
  selectedProductLine: string;
}

export const initialPLState: PLState = {
  manufacturers: [],
  productLines: []
};

export const initialFiltersState: FiltersState = {
  discipline: 'Piping',
  fitting: 'Bend',
  selectedProductLine: ''
};

// SELECTORS
export const getFiltersState = createFeatureSelector<FiltersState>(
  'FiltersSelector'
);

export const getPLState = createFeatureSelector<PLState>(
  'ProductLinesSelector'
);

export const getManufacturersAndPls = createSelector(
  getPLState,
  state => ({
    manufacturers: state.manufacturers,
    productLines: state.productLines
  })
);

export const getCurrentFitting = createSelector(
  getFiltersState,
  state => ({ fitting: state.fitting, productline: state.selectedProductLine })
);

// REDUCERS

const productLinesReducer = createReducer(
  initialPLState,
  on(ESActions.loadManufacturersSuccess, (state, { manufacturers }) => ({
    ...state,
    manufacturers: manufacturers
  })),
  on(ESActions.loadProductLinesSuccess, (state, { productLines }) => ({
    ...state,
    productLines: productLines
  }))
);

const filtersReducer = createReducer(
  initialFiltersState,
  on(ESActions.changeDiscipline, (state, { newDiscipline }) => ({
    ...state,
    discipline: newDiscipline
  })),
  on(ESActions.changeFitting, (state, { newFitting }) => ({
    ...state,
    fitting: newFitting
  })),
  on(ESActions.selectProductLine, (state, { selectedProductline }) => ({
    ...state,
    selectedProductLine: selectedProductline
  }))
);

export function reducerFilters(
  state: FiltersState | undefined,
  action: Action
): FiltersState {
  return filtersReducer(state, action);
}

export function reducerPLS(
  state: PLState | undefined,
  action: Action
): PLState {
  return productLinesReducer(state, action);
}
