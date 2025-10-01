import { createSelector } from '@ngrx/store';
import { getContentListManagementState } from '../content-list-management.reducer';

export const getListState = createSelector(getContentListManagementState, (state) => state.list);

export const getLists = createSelector(getListState, (state) => state.lists);
export const getSelectedList = createSelector(getListState, (state) => state.selectedList);
export const getExpandedListIds = createSelector(getListState, (state) => state.expandedListIds);
export const getListsLoadedStatus = createSelector(getListState, (state) => state.listsLoaded);
export const getCategories = createSelector(getListState, (state) => state.categories);
export const getIsSpinnerVisible = createSelector(getListState, (state) => state.isSpinnerVisible);
export const getContentListTreeStatesByCategory = createSelector(
  getListState,
  (state) => state.contentListTreeStatesByCategory
);
export const getEntityId = createSelector(getListState, (state) => state.entityId);
