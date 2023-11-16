import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContentListManagementState, CONTENT_LIST_MANAGEMENT_FEATURE_KEY } from './content-list-management.reducer';

const getContentListManagementState = createFeatureSelector<ContentListManagementState>(
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY
);

const getLists = createSelector(getContentListManagementState, (state) => state.lists);
const getSelectedList = createSelector(getContentListManagementState, (state) => state.selectedList);
const getListsLoadedStatus = createSelector(getContentListManagementState, (state) => state.listsLoaded);
const getCategories = createSelector(getContentListManagementState, (state) => state.categories);
const getItems = createSelector(getContentListManagementState, (state) => state.items);
const getItemsLoadedStatus = createSelector(getContentListManagementState, (state) => state.itemsLoaded);
const getIsSpinnerVisible = createSelector(getContentListManagementState, (state) => state.isSpinnerVisible);

export const contentListManagementQuery = {
  getLists,
  getSelectedList,
  getListsLoadedStatus,
  getCategories,
  getItems,
  getItemsLoadedStatus,
  getIsSpinnerVisible,
};
