import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContentListManagementState, CONTENT_LIST_MANAGEMENT_FEATURE_KEY } from './content-list-management.reducer';

const getContentListManagementState = createFeatureSelector<ContentListManagementState>(
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY
);

const getContentLists = createSelector(getContentListManagementState, (state) => state.contentLists);
const getSelectedContentList = createSelector(getContentListManagementState, (state) => state.selectedContentList);
const getContentListLoadedStatus = createSelector(getContentListManagementState, (state) => state.contentListsLoaded);
const getCategories = createSelector(getContentListManagementState, (state) => state.categories);
const getItems = createSelector(getContentListManagementState, (state) => state.items);
const getItemsLoadedStatus = createSelector(getContentListManagementState, (state) => state.itemsLoaded);

export const contentListManagementQuery = {
  getContentLists,
  getSelectedContentList,
  getContentListLoadedStatus,
  getCategories,
  getItems,
  getItemsLoadedStatus,
};
