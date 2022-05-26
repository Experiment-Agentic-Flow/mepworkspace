/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Action, createReducer, on, createFeatureSelector, createSelector } from '@ngrx/store';
import * as ESActions from './elementselector-shell.actions';
import * as util from '@hcworkspace/teklamep/elementselector/util';
import { Property, Manufacturer, FilterItem, PropertyMapping } from '@hcworkspace/teklamep/shared/content-service';
import { SelectableProperties, SelectedItem } from '@hcworkspace/teklamep/elementselector/util';

// ------------------------------------------- Interfaces  -------------------------------------------
/**
 * Error state interface
 */
export interface ErrorState {
  error: any;
  warning: { name: string; type: string };
}

/**
 * Tree view state interface
 */
export interface TreeViewState {
  manufacturers: Manufacturer[];
  showTreeViewLoading: boolean;
  noContent: boolean;
}

/**
 * Filters state interface
 */
export interface FiltersState {
  fittingsMap: Map<string, Property[]>;
  discipline: string;
  availableDisciplines: FilterItem[];
  shape: FilterItem;
  availableShapes: FilterItem[];
  fitting: string;
  selectedProductLine: string;
  areFiltersDisabled: boolean;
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

/**
 * Trimble id state interface
 */
export interface EditComponentState {
  editComponent: any;
  isComponentLoading: boolean;
}

/**
 * Common Properties state interface
 */
export interface CommonPropertiesState {
  commonProperties: any;
}

/**
 * Selected item state interface
 */
export interface SelectedItemState {
  manufacturerName: string;
  productLineName: string;
  properties: SelectedItem[];
}

// ------------------------------------------- Initial States  -------------------------------------------
/**
 * Initial Error State
 */
export const initialErrorState: ErrorState = {
  error: undefined,
  warning: undefined,
};

/**
 * Initial TreeView State
 */
export const initialTreeViewState: TreeViewState = {
  manufacturers: [],
  showTreeViewLoading: false,
  noContent: false,
};

/**
 * Initial Filters State
 */
export const initialFiltersState: FiltersState = {
  fittingsMap: undefined,
  discipline: 'Piping',
  availableDisciplines: [],
  shape: {
    id: 'Round',
    name: 'Round',
  },
  availableShapes: [],
  fitting: '',
  selectedProductLine: undefined,
  areFiltersDisabled: false,
};

/**
 * Initial Selectable Properties State
 */
export const initialSelectablePropertiesState: SelectablePropertiesState = {
  selectablePropertiesContent: {},
  selectablePropertiesHeader: [],
  components: [],
  showSelectablePropertiesLoading: false,
  noContent: false,
};

/**
 * Initial Trimble Id State
 */
export const initialTrimbleIdState: TrimbleIdState = {
  trimbleId: '',
};

/**
 * Initial Edit Component State
 */
export const initialEditComponentState: EditComponentState = {
  editComponent: undefined,
  isComponentLoading: true,
};

/**
 * Initial Common Properties State
 */
export const initialCommonPropertiesState: CommonPropertiesState = {
  commonProperties: {},
};

/**
 * Initial Selected item state
 */
export const initialSelectedItemState: SelectedItemState = {
  manufacturerName: '',
  productLineName: '',
  properties: [],
};

// ------------------------------------------- Selectors  -------------------------------------------

// FILTERS SECTION

export const getFiltersState = createFeatureSelector<FiltersState>('filters');

/**
 * categories selector
 */
export const getDiscipline = createSelector(getFiltersState, (state: FiltersState) => ({
  discipline: state.discipline,
}));

export const getAvailableDisciplines = createSelector(getFiltersState, (state: FiltersState) => ({
  disciplines: state.availableDisciplines,
}));

export const getAvailableShapes = createSelector(getFiltersState, (state: FiltersState) => ({
  shapes: state.availableShapes,
}));

export const getShape = createSelector(getFiltersState, (state: FiltersState) => ({
  shape: state.shape,
}));

export const getFittings = createSelector(getFiltersState, (state: FiltersState) => ({
  fittingsMap: state.fittingsMap,
  fitting: state.fitting,
}));

export const getCurrentFitting = createSelector(getFiltersState, (state: FiltersState) => ({
  fitting: state.fitting,
  productline: state.selectedProductLine,
}));

export const getFiltersDisabledStatus = createSelector(getFiltersState, (state: FiltersState) => ({
  areFiltersDisabled: state.areFiltersDisabled,
}));

// SELECTABLE PROPERTIES SECTION
export const getSelectablePropsState = createFeatureSelector<SelectablePropertiesState>('selectableProperties');

/**
 * selectable properties content selector
 */
export const getSelectablePropertiesContent = createSelector(
  getSelectablePropsState,
  (state: SelectablePropertiesState) => state.selectablePropertiesContent
);

/**
 * selectable properties header selector
 */
export const getSelectablePropertiesHeader = createSelector(
  getSelectablePropsState,
  (state: SelectablePropertiesState) => state.selectablePropertiesHeader
);

/**
 * selectable properties components selector
 */
export const getSelectablePropertiesComponents = createSelector(
  getSelectablePropsState,
  (state: SelectablePropertiesState) => state.components
);

/**
 * selectable properties no content selector
 */
export const getSelectablePropertiesNoContent = createSelector(
  getSelectablePropsState,
  (state: SelectablePropertiesState) => state.noContent
);

export const getSelectablePropertiesList = createSelector(
  getSelectablePropertiesContent,
  getSelectablePropertiesHeader,
  getSelectablePropertiesComponents,
  getSelectablePropertiesNoContent,
  (
    selectablePropertiesContent: SelectableProperties,
    selectablePropertiesHeader: Property[],
    components: any,
    noContent: boolean
  ) => ({
    selectablePropertiesContent,
    selectablePropertiesHeader,
    components,
    noContent,
  })
);

// TREE VIEW SECTION
export const getTreeViewState = createFeatureSelector<TreeViewState>('treeView');

/**
 * manufacturers selector
 */
export const getManufacturers = createSelector(getTreeViewState, (state: TreeViewState) => state.manufacturers);

/**
 * no content for tree view selector
 */
export const getNoContent = createSelector(getTreeViewState, (state: TreeViewState) => state.noContent);

export const getTreeViewManufacturers = createSelector(
  getManufacturers,
  getNoContent,
  (manufacturers: Manufacturer[], noContent) => ({
    manufacturers,
    noContent,
  })
);

export const getTreeViewLoadingScreen = createSelector(
  getTreeViewState,
  (state: TreeViewState) => state.showTreeViewLoading
);
// ERROR SECTION
export const getErrorState = createFeatureSelector<ErrorState>('error');

export const getError = createSelector(getErrorState, (state: ErrorState) => state.error);

export const getWarning = createSelector(getErrorState, (state: ErrorState) => state.warning);

// TRIMBLEID SECTION
export const getTrimbleIdState = createFeatureSelector<TrimbleIdState>('trimbleId');

export const getTrimbleId = createSelector(getTrimbleIdState, (state: TrimbleIdState) => state.trimbleId);

export const getSelectablePropertiesLoadingScreen = createSelector(
  getSelectablePropsState,
  (state: SelectablePropertiesState) => state.showSelectablePropertiesLoading
);

// EDIT COMPONENT SECTION
export const getEditComponentState = createFeatureSelector<EditComponentState>('editComponent');

export const getEditComponent = createSelector(
  getEditComponentState,
  (state: EditComponentState) => state.editComponent
);

export const getEditComponentLoadingStatus = createSelector(
  getEditComponentState,
  (state: EditComponentState) => state.isComponentLoading
);

// COMMON PROPERTIES SECTION
export const getCommonPropertiesState = createFeatureSelector<CommonPropertiesState>('commonProperties');

export const getCommonProperties = createSelector(
  getCommonPropertiesState,
  (state: CommonPropertiesState) => state.commonProperties
);

// SELECTED ITEM SECTION
export const getSelectedItemState = createFeatureSelector<SelectedItemState>('selectedItem');

export const getSelectedManufacturer = createSelector(
  getSelectedItemState,
  (state: SelectedItemState) => state.manufacturerName
);

export const getSelectedProductline = createSelector(
  getSelectedItemState,
  (state: SelectedItemState) => state.productLineName
);

export const getSelectedProperties = createSelector(
  getSelectedItemState,
  (state: SelectedItemState) => state.properties
);

// REDUCERS

const errorReducer = createReducer(
  initialErrorState,
  on(ESActions.displayError, (state, { newError }) => ({
    ...state,
    error: newError,
  })),
  on(ESActions.displayWarning, (state, { newWarning }) => ({
    ...state,
    warning: newWarning,
  }))
);

const treeViewReducer = createReducer(
  initialTreeViewState,
  on(
    ESActions.loadManufacturersSuccess,
    (state, { manufacturers, noContent }): TreeViewState => ({
      ...state,
      manufacturers,
      noContent,
    })
  ),
  on(
    ESActions.showTreeViewLoadingScreen,
    (state, { showTreeViewLoading, manufacturers, noContent }): TreeViewState => ({
      ...state,
      showTreeViewLoading,
      manufacturers,
      noContent,
    })
  )
);

const filtersReducer = createReducer(
  initialFiltersState,
  on(
    ESActions.loadFittingsSuccess,
    (state, { fittingsMap, newFitting }): FiltersState => ({
      ...state,
      fittingsMap,
      fitting: newFitting,
    })
  ),
  on(
    ESActions.changeDiscipline,
    (state, { newDiscipline }): FiltersState => ({
      ...state,
      discipline: newDiscipline ? newDiscipline : state.discipline,
    })
  ),
  on(
    ESActions.initializeDisciplines,
    (state, { disciplines }): FiltersState => ({
      ...state,
      availableDisciplines: disciplines,
      discipline: disciplines[0].id,
    })
  ),
  on(
    ESActions.changeShape,
    (state, { newShape }): FiltersState => ({
      ...state,
      shape: newShape ? newShape : state.shape,
    })
  ),
  on(
    ESActions.loadShapesSuccess,
    (state, { shapes }): FiltersState => ({
      ...state,
      availableShapes: shapes,
      shape: shapes[0],
    })
  ),
  on(
    ESActions.changeFitting,
    (state, { newFitting }): FiltersState => ({
      ...state,
      fitting: newFitting ? newFitting : state.fitting,
      selectedProductLine: undefined,
    })
  ),
  on(
    ESActions.changeProductLine,
    (state, { newSelectedProductLine }): FiltersState => ({
      ...state,
      selectedProductLine: newSelectedProductLine ? newSelectedProductLine : undefined,
    })
  ),
  on(
    ESActions.changeFiltersDisabledStatus,
    (state, { newValue }): FiltersState => ({
      ...state,
      areFiltersDisabled: newValue,
    })
  ),
  on(
    ESActions.loadToBeEditedComponentSuccess,
    (state, { editComponent }): FiltersState => ({
      ...state,
      discipline: editComponent.product.tradeDisciplines,
      fitting: PropertyMapping.productClassToCategory(
        editComponent.product.class.toLowerCase(),
        editComponent.product.class.toLowerCase()
      ),
      shape: util.getShape(
        editComponent.product.tradeDisciplines,
        PropertyMapping.productClassToCategory(
          editComponent.product.class.toLowerCase(),
          editComponent.product.type.toLowerCase()
        )
      ),
    })
  )
);

const selectablePropertiesReducer = createReducer(
  initialSelectablePropertiesState,
  on(
    ESActions.loadSelectablePropertiesContentSuccess,
    (state, { selectablePropertiesContent, components, noContent }): SelectablePropertiesState => ({
      ...state,
      selectablePropertiesContent,
      components,
      noContent,
    })
  ),
  on(
    ESActions.loadSelectablePropertiesHeaderSuccess,
    (state, { selectablePropertiesHeader }): SelectablePropertiesState => ({
      ...state,
      selectablePropertiesHeader,
      selectablePropertiesContent: {},
    })
  ),
  on(
    ESActions.showSelectablePropertiesLoadingScreen,
    (state, { showSelectablePropertiesLoading }): SelectablePropertiesState => ({
      ...state,
      showSelectablePropertiesLoading,
      selectablePropertiesContent: showSelectablePropertiesLoading ? {} : state.selectablePropertiesContent,
      noContent: showSelectablePropertiesLoading ? false : state.noContent,
    })
  )
);

const trimbleIdReducer = createReducer(
  initialTrimbleIdState,
  on(
    ESActions.foundTrimbleId,
    (state, { trimbleId }): TrimbleIdState => ({
      ...state,
      trimbleId,
    })
  )
);

const editComponentReducer = createReducer(
  initialEditComponentState,
  on(
    ESActions.loadToBeEditedComponentSuccess,
    (state, { editComponent }): EditComponentState => ({
      ...state,
      isComponentLoading: false,
      editComponent,
    })
  ),
  on(
    ESActions.loadToBeEditedComponentFail,
    (state): EditComponentState => ({
      ...state,
      isComponentLoading: false,
      editComponent: null,
    })
  )
);

const commonPropertiesReducer = createReducer(
  initialCommonPropertiesState,
  on(
    ESActions.loadCommonProperties,
    (state, { commonProperties }): CommonPropertiesState => ({
      ...state,
      commonProperties: Object.assign({}, commonProperties),
    })
  )
);

const selectedItemReducer = createReducer(
  initialSelectedItemState,
  on(ESActions.changeSelectedItemManufacturer, (state, { manufacturer }) => ({
    ...state,
    manufacturerName: manufacturer,
  })),
  on(ESActions.changeSelectedItemProductLine, (state, { productLine }) => ({
    ...state,
    productLineName: productLine,
  })),
  on(ESActions.changeSelectedItemProperties, (state, { item }) => {
    const index = state.properties.findIndex((prop) => prop.property === item.property);
    const resultedProperties = state.properties.slice();
    if (index === -1) {
      resultedProperties.push(item);
    } else {
      resultedProperties[index] = item;
    }
    return { ...state, properties: resultedProperties };
  })
);

// reducers
export const reducerError = (state: ErrorState | undefined, action: Action): ErrorState => errorReducer(state, action);

export const reducerFilters = (state: FiltersState | undefined, action: Action): FiltersState =>
  filtersReducer(state, action);

export const reducerTreeView = (state: TreeViewState | undefined, action: Action): TreeViewState =>
  treeViewReducer(state, action);

export const reducerSelectableProperties = (
  state: SelectablePropertiesState | undefined,
  action: Action
): SelectablePropertiesState => selectablePropertiesReducer(state, action);

export const reducerTrimbleId = (state: TrimbleIdState | undefined, action: Action): TrimbleIdState =>
  trimbleIdReducer(state, action);

export const reducerEditComponent = (state: EditComponentState | undefined, action: Action): EditComponentState =>
  editComponentReducer(state, action);

export const reducerCommonProperties = (
  state: CommonPropertiesState | undefined,
  action: Action
): CommonPropertiesState => commonPropertiesReducer(state, action);

export const reducerSelectedItem = (state: SelectedItemState | undefined, action: Action): SelectedItemState =>
  selectedItemReducer(state, action);
