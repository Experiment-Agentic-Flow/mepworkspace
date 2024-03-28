import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContentListManagementState, CONTENT_LIST_MANAGEMENT_FEATURE_KEY } from './content-list-management.reducer';

const getContentListManagementState = createFeatureSelector<ContentListManagementState>(
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY
);

const getLists = createSelector(getContentListManagementState, (state) => state.lists);
const getSelectedList = createSelector(getContentListManagementState, (state) => state.selectedList);
const getExpandedListIds = createSelector(getContentListManagementState, (state) => state.expandedListIds);
const getListsLoadedStatus = createSelector(getContentListManagementState, (state) => state.listsLoaded);
const getCategories = createSelector(getContentListManagementState, (state) => state.categories);
const getIsSpinnerVisible = createSelector(getContentListManagementState, (state) => state.isSpinnerVisible);
const getContentListTreeStatesByCategory = createSelector(
  getContentListManagementState,
  (state) => state.contentListTreeStatesByCategory
);
const getIsAddItemSpinnerVisible = createSelector(getContentListManagementState, (state) => state.isAddItemSpinnerVisible);

export const ContentListQuery = {
  getLists,
  getSelectedList,
  getExpandedListIds,
  getListsLoadedStatus,
  getCategories,
  getIsSpinnerVisible,
  getContentListTreeStatesByCategory,
  getIsAddItemSpinnerVisible
};
