import {
  Action,
  createReducer,
  on,
  createFeatureSelector,
  createSelector
} from '@ngrx/store';
import * as ESActions from './es-shell.actions';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';

export interface TreeViewState {
  manufacturers: FilterItem[];
  productLines: FilterItem[];
}

export interface FiltersState {
  discipline: string;
  fitting: string;
  selectedProductLine: string;
}

export const initialTreeViewState: TreeViewState = {
  manufacturers: [],
  productLines: []
};

export const initialFiltersState: FiltersState = {
  discipline: 'Piping',
  fitting: 'Bend',
  selectedProductLine: ''
};

// SELECTORS
export const getFiltersState = createFeatureSelector<FiltersState>('Filters');

export const getPLState = createFeatureSelector<TreeViewState>('TreeView');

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
  initialTreeViewState,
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

export function reducerTreeView(
  state: TreeViewState | undefined,
  action: Action
): TreeViewState {
  return productLinesReducer(state, action);
}
