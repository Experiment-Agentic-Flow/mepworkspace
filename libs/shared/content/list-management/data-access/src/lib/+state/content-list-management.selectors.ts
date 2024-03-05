import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContentListManagementState, CONTENT_LIST_MANAGEMENT_FEATURE_KEY } from './content-list-management.reducer';

const getContentListManagementState = createFeatureSelector<ContentListManagementState>(
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY
);

const getLists = createSelector(getContentListManagementState, (state) => state.lists);
const getListItems = createSelector(getContentListManagementState, (state) => state.listItems);
const getSelectedList = createSelector(getContentListManagementState, (state) => state.selectedList);
const getExpandedListIds = createSelector(getContentListManagementState, (state) => state.expandedListIds);
const getListsLoadedStatus = createSelector(getContentListManagementState, (state) => state.listsLoaded);
const getCategories = createSelector(getContentListManagementState, (state) => state.categories);
const getIsSpinnerVisible = createSelector(getContentListManagementState, (state) => state.isSpinnerVisible);
const getContentListTreeStatesByCategory = createSelector(
  getContentListManagementState,
  (state) => state.contentListTreeStatesByCategory
);


const getCreatedItem = createSelector(getContentListManagementState, (state) => state.createdItem);
const getItemCreatedFailure = createSelector(getContentListManagementState, (state) => state.itemCreatedFailure);

export const contentListManagementQuery = {
  getLists,
  getSelectedList,
  getExpandedListIds,
  getListsLoadedStatus,
  getCategories,
  getIsSpinnerVisible,
  getContentListTreeStatesByCategory,
  getListItems,
  getCreatedItem,
  getItemCreateFailure: getItemCreatedFailure
};
