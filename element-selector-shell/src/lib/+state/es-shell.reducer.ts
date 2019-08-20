/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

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

// interfaces
export interface ErrorState {
  error: any;
}

// interfaces
export interface TreeViewState {
  manufacturers: Manufacturer[];
  error: any;
  showTreeViewLoading: boolean;
}

export interface FiltersState {
  discipline: string;
  fitting: string;
  selectedProductLine: string;
}

export interface SelectablePropertiesState {
  selectablePropertiesContent: SelectableProperties;
  selectablePropertiesHeader: Property[];
  components: any[];
}

export interface TrimbleIdState {
  trimbleId: string;
}

// initial states
export const initialErrorState: ErrorState = {
  error: null
};

export const initialTreeViewState: TreeViewState = {
  manufacturers: [],
  error: null,
  showTreeViewLoading: false
};

export const initialFiltersState: FiltersState = {
  discipline: 'Piping',
  fitting: 'bend',
  selectedProductLine: ''
};

export const initialSelectablePropertiesState: SelectablePropertiesState = {
  selectablePropertiesContent: {},
  selectablePropertiesHeader: categories.get('bend'),
  components: []
};

export const initialTrimbleIdState: TrimbleIdState = {
  trimbleId: ''
};

// SELECTORS
export const getFiltersState = createFeatureSelector<FiltersState>('Filters');
export const getSelectablePropsState = createFeatureSelector<
  SelectablePropertiesState
>('SelectableProperties');
export const getTreeViewState = createFeatureSelector<TreeViewState>(
  'TreeView'
);
export const getTrimbleIdState = createFeatureSelector<TrimbleIdState>(
  'TrimbleId'
);

export const getError = createSelector(
  getTreeViewState,
  (state: TreeViewState) => state.error
);

export const getSelectablePropertiesList = createSelector(
  getSelectablePropsState,
  (state: SelectablePropertiesState) => ({
    selectablePropertiesContent: state.selectablePropertiesContent,
    selectablePropertiesHeader: state.selectablePropertiesHeader,
    components: state.components
  })
);

export const getManufacturers = createSelector(
  getTreeViewState,
  (state: TreeViewState) => state.manufacturers
);

export const getCurrentFitting = createSelector(
  getFiltersState,
  (state: FiltersState) => ({
    fitting: state.fitting,
    productline: state.selectedProductLine
  })
);

export const getTrimbleId = createSelector(
  getTrimbleIdState,
  (state: TrimbleIdState) => state.trimbleId
);

// REDUCERS

const errorReducer = createReducer(
  initialErrorState,
  on(ESActions.LoadFail, (state, { newError }) => ({
    ...state,
    error: newError
  }))
);

const treeViewReducer = createReducer(
  initialTreeViewState,
  on(
    ESActions.loadManufacturersSuccess,
    (state, { manufacturers }): TreeViewState => ({
      ...state,
      manufacturers: manufacturers ? manufacturers : []
    })
  ),
  on(
    ESActions.LoadFail,
    (state, { newError }): TreeViewState => ({
      ...state,
      error: newError
    })
  ),
  on(
    ESActions.showTreeViewLoadingScreen,
    (state, { showTreeViewLoading }): TreeViewState => ({
      ...state,
      showTreeViewLoading: showTreeViewLoading
    })
  )
);

const filtersReducer = createReducer(
  initialFiltersState,
  on(
    ESActions.changeDiscipline,
    (state, { newDiscipline }): FiltersState => ({
      ...state,
      discipline: newDiscipline ? newDiscipline : state.discipline
    })
  ),
  on(
    ESActions.changeFitting,
    (state, { newFitting }): FiltersState => ({
      ...state,
      fitting: newFitting ? newFitting : state.fitting
    })
  ),
  on(
    ESActions.changeProductLine,
    (state, { newSelectedProductLine }): FiltersState => ({
      ...state,
      selectedProductLine: newSelectedProductLine
        ? newSelectedProductLine
        : state.selectedProductLine
    })
  ),
  on(ESActions.InitiliazeTreeView, (state): FiltersState => ({ ...state }))
);

const selectablePropertiesReducer = createReducer(
  initialSelectablePropertiesState,
  on(
    ESActions.loadSelectablePropertiesContentSuccess,
    (
      state,
      { selectablePropertiesContent, components }
    ): SelectablePropertiesState => ({
      ...state,
      selectablePropertiesContent,
      components
    })
  ),
  on(
    ESActions.loadSelectablePropertiesHeaderSuccess,
    (state, { selectablePropertiesHeader }): SelectablePropertiesState => ({
      ...state,
      selectablePropertiesHeader,
      selectablePropertiesContent: {}
    })
  )
);

const trimbleIdReducer = createReducer(
  initialTrimbleIdState,
  on(
    ESActions.foundTrimbleId,
    (state, { trimbleId }): TrimbleIdState => ({
      ...state,
      trimbleId
    })
  )
);

// reducers
export function reducerError(
  state: ErrorState | undefined,
  action: Action
): ErrorState {
  return errorReducer(state, action);
}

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

export function reducerTrimbleId(
  state: TrimbleIdState | undefined,
  action: Action
): TrimbleIdState {
  return trimbleIdReducer(state, action);
}
