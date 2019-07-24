import {
  Action,
  createReducer,
  on,
  createFeatureSelector,
  createSelector
} from '@ngrx/store';
import * as ESActions from './es-shell.actions';
import {
  FilterItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { SelectableProperties } from '../utils/selectable-properties';

//interfaces
export interface TreeViewState {
  manufacturers: FilterItem[];
  productLines: FilterItem[];
}

export interface FiltersState {
  discipline: string;
  fitting: string;
  selectedProductLine: string;
}

export interface SelectablePropertiesState {
  selectablePropertiesContent: SelectableProperties;
  selectablePropertiesHeader: Property[];
}

//initial states
export const initialTreeViewState: TreeViewState = {
  manufacturers: [],
  productLines: []
};

export const initialFiltersState: FiltersState = {
  discipline: 'Piping',
  fitting: 'Bend',
  selectedProductLine: ''
};

export const initialSelectablePropertiesState: SelectablePropertiesState = {
  selectablePropertiesContent: {},
  selectablePropertiesHeader: [
    { propertyName: 'Type' },
    {
      propertyName: 'Diameter1Description',
      sortingPropertyName: 'Diameter1'
    },
    { propertyName: 'Diameter2Description', sortingPropertyName: 'Diameter2' }
  ]
};

// SELECTORS
export const getFiltersState = createFeatureSelector<FiltersState>('Filters');
export const getSPState = createFeatureSelector<SelectablePropertiesState>(
  'SelectableProperties'
);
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
    manufacturers: state.manufacturers,
    productLines: state.productLines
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
  on(ESActions.changeProductLine, (state, { newSelectedProductLine }) => ({
    ...state,
    selectedProductLine: newSelectedProductLine
  }))
);

const selectablePropertiesReducer = createReducer(
  initialSelectablePropertiesState,
  on(
    ESActions.loadSelectablePropertiesContentSuccess,
    (state, { selectablePropertiesContent }) => ({
      ...state,
      selectablePropertiesCont: selectablePropertiesContent
    })
  ),
  on(
    ESActions.loadSelectablePropertiesHeaderSuccess,
    (state, { selectablePropertiesHeader }) => ({
      ...state,
      selectablePropertiesHeader: selectablePropertiesHeader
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
