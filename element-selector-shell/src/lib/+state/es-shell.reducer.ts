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
import {
  SelectableProperties,
  categories
} from '@contentselectorworkspacenew/es/util';

<<<<<<< Updated upstream
// ------------------------------------------- Interfaces  -------------------------------------------
/**
 * Error state interface
 */
=======
//interfaces
>>>>>>> Stashed changes
export interface ErrorState {
  error: any;
}

<<<<<<< Updated upstream
/**
 * Tree view state interface
 */
=======

>>>>>>> Stashed changes
export interface TreeViewState {
  manufacturers: Manufacturer[];
  error: any;
  showTreeViewLoading: boolean;
  noContent: boolean;
}

/**
 * Filters state interface
 */
export interface FiltersState {
  discipline: string;
  fitting: string;
  selectedProductLine: string;
}

/**
 * Selectable properties state interface
 */
export interface SelectablePropertiesState {
  selectablePropertiesContent: SelectableProperties;
  selectablePropertiesHeader: Property[];
  components: any[];
  showSelectablePropertiesLoading: boolean;
  noContent: boolean;
}

/**
 * Trimble id state interface
 */
export interface TrimbleIdState {
  trimbleId: string;
}

<<<<<<< Updated upstream
// ------------------------------------------- Initial States  -------------------------------------------
/**
 * Initial Error State
 */
=======
//initial states
>>>>>>> Stashed changes
export const initialErrorState: ErrorState = {
  error: null
};

<<<<<<< Updated upstream
/**
 * Initial TreeView State
 */
=======

>>>>>>> Stashed changes
export const initialTreeViewState: TreeViewState = {
  manufacturers: [],
  error: null,
  showTreeViewLoading: false,
  noContent: false
};

/**
 * Initial Filters State
 */
export const initialFiltersState: FiltersState = {
  discipline: 'Piping',
  fitting: 'bend',
  selectedProductLine: undefined
};

/**
 * Initial Selectable Properties State
 */
export const initialSelectablePropertiesState: SelectablePropertiesState = {
  selectablePropertiesContent: {},
  selectablePropertiesHeader: categories.get('bend'),
  components: [],
  showSelectablePropertiesLoading: false,
  noContent: false
};

/**
 * Initial Trimble Id State
 */
export const initialTrimbleIdState: TrimbleIdState = {
  trimbleId: ''
};

// ------------------------------------------- Selectors  -------------------------------------------

// FILTERS SECTION
export const getFiltersState = createFeatureSelector<FiltersState>('Filters');

export const getCurrentFitting = createSelector(
  getFiltersState,
  (state: FiltersState) => ({
    fitting: state.fitting,
    productline: state.selectedProductLine
  })
);

// SELECTABLE PROPERTIES SECTION
export const getSelectablePropsState = createFeatureSelector<
  SelectablePropertiesState
>('SelectableProperties');

export const getSelectablePropertiesList = createSelector(
  getSelectablePropsState,
  (state: SelectablePropertiesState) => ({
    selectablePropertiesContent: state.selectablePropertiesContent,
    selectablePropertiesHeader: state.selectablePropertiesHeader,
    components: state.components,
    noContent: state.noContent
  })
);

// TREE VIEW SECTION
export const getTreeViewState = createFeatureSelector<TreeViewState>(
  'TreeView'
);

export const getManufacturers = createSelector(
  getTreeViewState,
  (state: TreeViewState) => ({
    manufacturers: state.manufacturers,
    noContent: state.noContent
  })
);

export const getTreeViewLoadingScreen = createSelector(
  getTreeViewState,
  (state: TreeViewState) => state.showTreeViewLoading
);

export const getError = createSelector(
  getTreeViewState,
  (state: TreeViewState) => state.error
);

// TRIMBLEID SECTION
export const getTrimbleIdState = createFeatureSelector<TrimbleIdState>(
  'TrimbleId'
);

export const getTrimbleId = createSelector(
  getTrimbleIdState,
  (state: TrimbleIdState) => state.trimbleId
);

export const getSelectablePropertiesLoadingScreen = createSelector(
  getSelectablePropsState,
  (state: SelectablePropertiesState) => state.showSelectablePropertiesLoading
);

// REDUCERS

const errorReducer = createReducer(
  initialErrorState,
<<<<<<< Updated upstream
  on(ESActions.LoadFail, (state, { newError }) => ({
    ...state,
    error: newError
  }))
);

=======
  on(ESActions.LoadFail, (state, { newError }) => ({ ...state, error: newError }))
);


>>>>>>> Stashed changes
const treeViewReducer = createReducer(
  initialTreeViewState,
  on(
    ESActions.loadManufacturersSuccess,
    (state, { manufacturers, noContent }): TreeViewState => ({
      ...state,
      manufacturers: manufacturers ? manufacturers : [],
      noContent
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
      showTreeViewLoading,
      manufacturers: showTreeViewLoading ? [] : state.manufacturers,
      noContent: showTreeViewLoading ? false : state.noContent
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
      fitting: newFitting ? newFitting : state.fitting,
      selectedProductLine: undefined
    })
  ),
  on(
    ESActions.changeProductLine,
    (state, { newSelectedProductLine }): FiltersState => ({
      ...state,
      selectedProductLine: newSelectedProductLine
        ? newSelectedProductLine
        : undefined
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
      { selectablePropertiesContent, components, noContent }
    ): SelectablePropertiesState => ({
      ...state,
      selectablePropertiesContent,
      components,
      noContent
    })
  ),
  on(
    ESActions.loadSelectablePropertiesHeaderSuccess,
    (state, { selectablePropertiesHeader }): SelectablePropertiesState => ({
      ...state,
      selectablePropertiesHeader,
      selectablePropertiesContent: {}
    })
  ),
  on(
    ESActions.showSelectablePropertiesLoadingScreen,
    (
      state,
      { showSelectablePropertiesLoading }
    ): SelectablePropertiesState => ({
      ...state,
      showSelectablePropertiesLoading,
      selectablePropertiesContent: showSelectablePropertiesLoading
        ? {}
        : state.selectablePropertiesContent,
      noContent: showSelectablePropertiesLoading ? false : state.noContent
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

<<<<<<< Updated upstream
// reducers
=======
//reducers
>>>>>>> Stashed changes
export function reducerError(
  state: ErrorState | undefined,
  action: Action
): ErrorState {
<<<<<<< Updated upstream
  return errorReducer(state, action);
}

=======
  return errorReducer(state, action)
}


>>>>>>> Stashed changes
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
