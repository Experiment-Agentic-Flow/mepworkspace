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
  url: string;
  manufacturers: FilterItem[];
}

export const initialState: ESState = {
  discipline: 'Piping',
  fitting: 'Bend',
  url: '',
  manufacturers: []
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
export const getManufacturers = createSelector(
  getFeatureState,
  state => state.manufacturers
);

// REDUCERS
const elementSelectorReducer = createReducer(
  initialState,
  on(ESActions.changeDiscipline, (state, { newDiscipline }) => ({
    ...state,
    filterUrl: newDiscipline
  })),
  on(ESActions.changeFitting, (state, { newFitting }) => ({
    ...state,
    filterUrl: newFitting
  })),
  on(ESActions.changeUrl, (state, { newUrl }) => ({
    ...state,
    url: newUrl
  })),
  on(ESActions.loadManufacturerAndPlsSuccess, (state, { manufacturers }) => ({
    ...state,
    manufacturers: manufacturers
  }))
);

export function reducer(state: ESState | undefined, action: Action): ESState {
  return elementSelectorReducer(state, action);
}
