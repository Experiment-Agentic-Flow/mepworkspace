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
export interface ErrorState {
  error: any;
}


export interface TreeViewState {
  manufacturers: Manufacturer[];
  error: any;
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
  trimbleId: string;
}

//initial states
export const initialErrorState: ErrorState = {
  error: null
};


export const initialTreeViewState: TreeViewState = {
  manufacturers: [],
  error: null
};

export const initialFiltersState: FiltersState = {
  discipline: 'Piping',
  fitting: 'bend',
  selectedProductLine: ''
};

export const initialSelectablePropertiesState: SelectablePropertiesState = {
  selectablePropertiesContent: {},
  selectablePropertiesHeader: categories.get('bend'),
  components: [],
  trimbleId: ''
};

// SELECTORS
export const getFiltersState = createFeatureSelector<FiltersState>('Filters');
export const getSPState = createFeatureSelector<SelectablePropertiesState>(
  'SelectableProperties'
);
export const getPLState = createFeatureSelector<TreeViewState>('TreeView');
export const getError = createSelector(
  getPLState,
  state => state.error
);

export const getSelectablePropertiesList = createSelector(
  getSPState,
  state => ({
    selectablePropertiesContent: state.selectablePropertiesContent,
    selectablePropertiesHeader: state.selectablePropertiesHeader,
    components: state.components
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

export const getTrimbleId = createSelector(
  getSPState,
  state => ({ trimbleId: state.trimbleId })
);

// REDUCERS

const errorReducer = createReducer(
  initialErrorState,
  on(ESActions.LoadFail, (state, { newError }) => ({ ...state, error: newError }))
);


const treeViewReducer = createReducer(
  initialTreeViewState,
  on(ESActions.loadManufacturersSuccess, (state, { manufacturers }) => ({
    ...state,
    manufacturers: manufacturers
  })),
  on(ESActions.LoadFail, (state, { newError }) => ({
    ...state,
    error: newError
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
  on(ESActions.InitiliazeTreeView, state => ({ ...state }))
);

const selectablePropertiesReducer = createReducer(
  initialSelectablePropertiesState,
  on(
    ESActions.loadSelectablePropertiesContentSuccess,
    (state, { selectablePropertiesContent, components }) => ({
      ...state,
      selectablePropertiesContent: selectablePropertiesContent,
      components: components
    })
  ),
  on(
    ESActions.loadSelectablePropertiesHeaderSuccess,
    (state, { selectablePropertiesHeader }) => ({
      ...state,
      selectablePropertiesHeader: selectablePropertiesHeader,
      selectablePropertiesContent: {}
    })
  ),
  on(
    ESActions.foundTrimbleId,
    (state, { trimbleId }): SelectablePropertiesState => ({
      ...state,
      trimbleId: trimbleId
    })
  )
);

//reducers
export function reducerError(
  state: ErrorState | undefined,
  action: Action
): ErrorState {
  return errorReducer(state, action)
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
