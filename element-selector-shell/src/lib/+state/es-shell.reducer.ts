import {
  Action,
  createReducer,
  on,
  createFeatureSelector,
  createSelector
} from '@ngrx/store';
import * as ESActions from './es-shell.actions';
import { FilterItem } from '@contentselectorworkspacenew/shared/data-access-msds';

// STORE/STATE INTERFACE
export interface ESState {
  discipline: string;
  fitting: string;
  selectedProductLine: string;
  url: string;
  manufacturers: FilterItem[];
  productLines: FilterItem[];
}

export const initialState: ESState = {
  discipline: 'Piping',
  fitting: 'Bend',
  url: '',
  manufacturers: [],
  productLines: [],
  selectedProductLine: ''
};

// SELECTORS
export const selectUrl = (state: ESState) => state.url;
export const getFeatureState = createFeatureSelector<ESState>(
  'ElementSelector'
);
export const getUrl = createSelector(
  getFeatureState,
  state => state.url
);

export const getManufacturersAndPls = createSelector(
  getFeatureState,
  state => ({
    manufacturers: state.manufacturers,
    productLines: state.productLines
  })
);

export const getCurrentFitting = createSelector(
  getFeatureState,
  state => ({ fitting: state.fitting, productline: state.selectedProductLine })
);

// REDUCERS
const elementSelectorReducer = createReducer(
  initialState,
  on(ESActions.changeDiscipline, (state, { newDiscipline }) => ({
    ...state,
    discipline: newDiscipline
  })),
  on(ESActions.changeFitting, (state, { newFitting }) => ({
    ...state,
    fitting: newFitting
  })),
  on(ESActions.changeUrl, (state, { newUrl }) => ({
    ...state,
    url: newUrl
  })),
  on(ESActions.initialLoad, (state, { newDiscipline, newFitting }) => ({
    ...state,
    discipline: newDiscipline,
    fitting: newFitting
  })),
  on(ESActions.loadManufacturersSuccess, (state, { manufacturers }) => ({
    ...state,
    manufacturers: manufacturers
  })),
  on(ESActions.loadProductLinesSuccess, (state, { productLines }) => ({
    ...state,
    productLines: productLines
  })),
  on(ESActions.selectProductLine, (state, { selectedProductline }) => ({
    ...state,
    selectedProductLine: selectedProductline
  }))
);

export function reducer(state: ESState | undefined, action: Action): ESState {
  return elementSelectorReducer(state, action);
}
