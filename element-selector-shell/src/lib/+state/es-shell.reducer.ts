import {
  Action,
  createReducer,
  on,
  createFeatureSelector,
  createSelector
} from '@ngrx/store';

import * as ESActions from './es-shell.actions';
import {
  Property,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { SelectableProperties } from '@contentselectorworkspacenew/es/util';
import { categories } from '@contentselectorworkspacenew/es/util';

//interfaces
export interface TreeViewState {
  manufacturers: Manufacturer[];
}

export interface FiltersState {
  discipline: string;
  fitting: string;
  selectedProductLine: string;
  error: string;
}

export interface SelectablePropertiesState {
  selectablePropertiesContent: SelectableProperties;
  selectablePropertiesHeader: Property[];
}

//initial states
export const initialTreeViewState: TreeViewState = {
  manufacturers: []
};

export const initialFiltersState: FiltersState = {
  discipline: 'Piping',
  fitting: 'bend',
  selectedProductLine: '',
  error: ''
};

export const initialSelectablePropertiesState: SelectablePropertiesState = {
  selectablePropertiesContent: {},
  selectablePropertiesHeader: categories.get('bend')
};

// SELECTORS
export const getFiltersState = createFeatureSelector<FiltersState>('Filters');
export const getSPState = createFeatureSelector<SelectablePropertiesState>(
  'SelectableProperties'
);
export const getError = createSelector(getFiltersState, state => state.error);
export const getPLState = createFeatureSelector<TreeViewState>('TreeView');

export const getSelectablePropertiesList = createSelector(
  getSPState,
  state => ({
    selectablePropertiesContent: state.selectablePropertiesContent,
    selectablePropertiesHeader: state.selectablePropertiesHeader
  })
);

export const getManufacturersAndPls = createSelector(
  getPLState,
  state => ({
    manufacturers: state.manufacturers
  })
);

export const getCurrentFitting = createSelector(
  getFiltersState,
  state => ({ fitting: state.fitting, productline: state.selectedProductLine })
);

// REDUCERS

const treeViewReducer = createReducer(
  initialTreeViewState,
  on(ESActions.loadManufacturersSuccess, (state, { manufacturers }) => ({
    ...state,
    manufacturers: manufacturers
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
  on(ESActions.changeProductLine, (state, { newSelectedProductLine }) => ({
    ...state,
    selectedProductLine: newSelectedProductLine
  })),
  on(ESActions.InitiliazeTreeView, state => ({ ...state })),
  on(ESActions.LoadFail, (state, { newError }) => ({ ...state, error: newError }))
);

const selectablePropertiesReducer = createReducer(
  initialSelectablePropertiesState,
  on(
    ESActions.loadSelectablePropertiesContentSuccess,
    (state, { selectablePropertiesContent }) => ({
      ...state,
      selectablePropertiesContent: selectablePropertiesContent
    })
  ),
  on(
    ESActions.loadSelectablePropertiesHeaderSuccess,
    (state, { selectablePropertiesHeader }) => ({
      ...state,
      selectablePropertiesHeader: selectablePropertiesHeader,
      selectablePropertiesContent: {}
    })
  )
);

//reducers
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
  return treeViewReducer(state, action);
}

export function reducerSelectableProperties(
  state: SelectablePropertiesState | undefined,
  action: Action
): SelectablePropertiesState {
  return selectablePropertiesReducer(state, action);
}
