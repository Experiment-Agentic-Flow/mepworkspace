import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ContentListManagementState, CONTENT_LIST_MANAGEMENT_FEATURE_KEY } from './content-list-management.reducer';

const getContentListManagementState = createFeatureSelector<ContentListManagementState>(CONTENT_LIST_MANAGEMENT_FEATURE_KEY);

const getContetListTreeItems = createSelector(getContentListManagementState, (state) => state.contentListTreeItems);

export const contentListManagementQuery = {
  getContetListTreeItems
};
