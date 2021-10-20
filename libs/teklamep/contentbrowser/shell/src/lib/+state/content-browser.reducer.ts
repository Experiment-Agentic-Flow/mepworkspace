/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FilterProperties, SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { Action, createReducer, on } from '@ngrx/store';
import * as ContentBrowserActions from './content-browser.actions';

// ------------------------------------------- Interfaces  -------------------------------------------
const emptyString = '';
/**
 * Tree view state interface
 */
export interface TreeViewState {
  isLoadingFilters: boolean;
  filterCategories: SearchFilterCategory[];
  selectedFilterKeys: string[];
}

/**
 * Entity state interface
 */
export interface EntityState {
  selectedEntity: any;
  filters: FilterProperties;
}

// ------------------------------------------- Initial States  -------------------------------------------

/**
 * Initial TreeView State
 */
export const initialTreeViewState: TreeViewState = {
  isLoadingFilters: true,
  filterCategories: [],
  selectedFilterKeys: [],
};

/**
 * Initial Entity State
 */
export const initialEntityState: EntityState = {
  selectedEntity: {},
  filters: {
    manufacturers: [],
    discipline: emptyString,
    componentGroup: emptyString,
    productType: emptyString,
    productSeries: emptyString,
    diameter: emptyString,
  },
};

// ------------------------------------------- Reducers  -------------------------------------------

// --------TREE VIEW
const treeViewReducer = createReducer(
  initialTreeViewState,
  on(
    ContentBrowserActions.updateSelectedFilters,
    (state, { selection }): TreeViewState => ({
      ...state,
      selectedFilterKeys: [...selection],
    })
  ),
  on(
    ContentBrowserActions.loadFilterCategoriesSuccess,
    (state, { selectionElementChildren }): TreeViewState => {
      if (state.selectedFilterKeys.length <= 0) {
        return { ...state, filterCategories: selectionElementChildren };
      }
      const lastSelectedId = state.selectedFilterKeys[state.selectedFilterKeys.length - 1];
      updateFilterWithsubcategories(state.filterCategories, selectionElementChildren, lastSelectedId);
      return { ...state };
    }
  ),
  on(
    ContentBrowserActions.updateFilterLoading,
    (state, { loadingState }): TreeViewState => ({
      ...state,
      isLoadingFilters: loadingState,
    })
  )
);

// reducers functions
export function reducerTreeView(state: TreeViewState | undefined, action: Action): TreeViewState {
  return treeViewReducer(state, action);
}

// --------ENTITY
const entityReducer = createReducer(
  initialEntityState,
  on(
    ContentBrowserActions.changeSelectedEntity,
    (state, { selectedEntity }): EntityState => ({
      ...state,
      selectedEntity: selectedEntity,
    })
  ),
  on(
    ContentBrowserActions.changeSelectedManufacturerOrDiscipline,
    (state): EntityState => ({
      ...state,
      filters: { ...initialEntityState.filters },
    })
  ),
  on(
    ContentBrowserActions.changeSelectedManufacturer,
    (state, { selected }): EntityState => ({
      ...state,
      filters: { ...state.filters, manufacturers: selected },
    })
  ),
  on(
    ContentBrowserActions.changeSelectedDiscipline,
    (state, { selected }): EntityState => ({
      ...state,
      filters: { ...state.filters, discipline: selected },
    })
  ),
  on(
    ContentBrowserActions.changeSelectedComponentGroup,
    (state, { selected }): EntityState => ({
      ...state,
      filters: { ...state.filters, componentGroup: selected },
    })
  ),
  on(
    ContentBrowserActions.changeSelectedProductType,
    (state, { selected }): EntityState => ({
      ...state,
      filters: { ...state.filters, productType: selected },
    })
  ),
  on(
    ContentBrowserActions.changeSelectedProductSeries,
    (state, { selected }): EntityState => ({
      ...state,
      filters: { ...state.filters, productSeries: selected },
    })
  ),
  on(
    ContentBrowserActions.changeSelectedDiameter,
    (state, { selected }): EntityState => ({
      ...state,
      filters: { ...state.filters, diameter: selected },
    })
  ),
  on(
    ContentBrowserActions.resetDetailsFilters,
    (state): EntityState => ({
      ...state,
      filters: {
        ...initialEntityState.filters,
        manufacturers: state.filters.discipline ? [] : state.filters.manufacturers,
        discipline: state.filters.discipline,
        componentGroup: state.filters.componentGroup,
        productType: state.filters.productType,
      },
    })
  )
);

// reducers functions
export function reducerEntity(state: EntityState | undefined, action: Action): EntityState {
  return entityReducer(state, action);
}

// ------------------------------------------- Helpers  -------------------------------------------

/**
 * Find and replace a filter in the tree with a copy that includes the loaded subcategories.
 * */
function updateFilterWithsubcategories(
  allFilters: SearchFilterCategory[],
  children: SearchFilterCategory[],
  parentFilterId: string
) {
  const categoryFilters = [...allFilters];
  const parentFilterIndex = categoryFilters.findIndex((filter) => filter.id === parentFilterId);

  if (parentFilterIndex > -1) {
    if (!categoryFilters[parentFilterIndex].children) {
      categoryFilters[parentFilterIndex].children = children;
    }
  } else {
    const childFilters = [];
    categoryFilters.forEach((filter) => {
      if (!!filter.children) {
        childFilters.push(...filter.children);
      }
    });
    updateFilterWithsubcategories(childFilters, children, parentFilterId);
  }
}
