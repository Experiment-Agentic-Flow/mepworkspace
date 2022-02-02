/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { EntityState, TreeViewState } from './content-browser.reducer';

// TREE VIEW SECTION
export const getTreeViewState = createFeatureSelector<TreeViewState>('TreeView');

const getFilterCategories = createSelector(getTreeViewState, (state: TreeViewState) => {
  return state.filterCategories;
});

const getLoadingState = createSelector(getTreeViewState, (state: TreeViewState) => {
  return state.isLoadingFilters;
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

// ENTITY SECTION
export const getEntityState = createFeatureSelector<EntityState>('Entity');

const getSelectedEntity = createSelector(getEntityState, (state: EntityState) => {
  return state.selectedEntity;
});

const getViewCreatedStatus = createSelector(getEntityState, (state: EntityState) => {
  return state.isViewCreated;
});

const getFilters = createSelector(getEntityState, (state: EntityState) => {
  return state.filters;
});

const getEditEntity = createSelector(getEntityState, (state: EntityState) => {
  return state.editEntity;
});

export const contentBrowserSelectors = {
  getFilterCategories,
  getViewCreatedStatus,
  getSelectedFilterCategories,
  getSelectedEntity,
  getFilters,
  getLoadingState,
  getEditEntity,
};
