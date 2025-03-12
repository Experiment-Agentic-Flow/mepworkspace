import { createSelector } from '@ngrx/store';
import { getContentListManagementState } from '../content-list-management.reducer';

export const getContextState = createSelector(getContentListManagementState, (state) => state.context);

export const getIsSanitizedContentShown = createSelector(getContextState, (state) => state.isSanitizedContentShown);

export const getIsOrderedContentShown = createSelector(getContextState, (state) => state.showOrderedContent);
