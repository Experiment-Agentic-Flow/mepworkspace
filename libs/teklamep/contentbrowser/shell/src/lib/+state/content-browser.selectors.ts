/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TreeViewState } from './content-browser.reducer';

// TREE VIEW SECTION
export const getTreeViewState = createFeatureSelector<TreeViewState>('TreeView');

const getFilterCategories = createSelector(getTreeViewState, (state: TreeViewState) => {
  return state.filterCategories;
});

const findFilter = (filterId: string, filters: SearchFilterCategory[]) => {
  const stack: Array<SearchFilterCategory> = [...filters];
  while (stack.length > 0) {
    const filter = stack.pop();
    if (filter.id === filterId) {
      return filter;
    }
    if (filter.children) {
      stack.push(...filter.children);
    }
  }
};

const getSelectedFilterCategories = createSelector(getTreeViewState, (state: TreeViewState) => {
  if (state.selectedFilterKeys.length > 0) {
    return state.selectedFilterKeys.map((key) => findFilter(key, state.filterCategories));
  }
  return [];
});

export const contentBrowserSelectors = {
  getFilterCategories,
  getSelectedFilterCategories,
};
