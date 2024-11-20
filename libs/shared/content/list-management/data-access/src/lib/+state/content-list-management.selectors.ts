import { createSelector } from '@ngrx/store';
import { getContentListManagementState } from './content-list-management.reducer';

export const getShowSanitizedContent = createSelector(getContentListManagementState, (state) => state.showSanitizedContent);
