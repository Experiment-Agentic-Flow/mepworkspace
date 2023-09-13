import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContentListManagementState, CONTENT_LIST_MANAGEMENT_FEATURE_KEY } from './content-list-management.reducer';

const getContentListManagementState = createFeatureSelector<ContentListManagementState>(
  CONTENT_LIST_MANAGEMENT_FEATURE_KEY
);

const getContentLists = createSelector(getContentListManagementState, (state) => state.contentLists);

const getCategories = createSelector(getContentListManagementState, (state) => state.categories);

export const contentListManagementQuery = {
  getContentLists,
  getCategories,
};
