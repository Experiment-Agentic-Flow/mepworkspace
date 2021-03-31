/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Action, createReducer, on } from '@ngrx/store';
import { SearchFilterCategory } from '../models/search-filter-category';
import * as ContentBrowserActions from './content-browser.actions';

// ------------------------------------------- Interfaces  -------------------------------------------

/**
 * Tree view state interface
 */
export interface TreeViewState {
  isLoadingFilters: boolean;
  filterCategories: SearchFilterCategory[];
  selectedFilterKeys: string[];
}

// ------------------------------------------- Initial States  -------------------------------------------

/**
 * Initial TreeView State
 */
export const initialTreeViewState: TreeViewState = {
  isLoadingFilters: false,
  filterCategories: [],
  selectedFilterKeys: [],
};

// ------------------------------------------- Reducers  -------------------------------------------

const treeViewReducer = createReducer(
  initialTreeViewState,
  on(
    ContentBrowserActions.updateSelectedFilters,
    (state, { selection }): TreeViewState => ({
      ...state,
      selectedFilterKeys: selection,
    })
  ),
  on(
    ContentBrowserActions.updateFilterLoading,
    (state, { loadingState }): TreeViewState => ({ ...state, isLoadingFilters: loadingState })
  )
);

// reducers functions
export function reducerTreeView(state: TreeViewState | undefined, action: Action): TreeViewState {
  return treeViewReducer(state, action);
}
