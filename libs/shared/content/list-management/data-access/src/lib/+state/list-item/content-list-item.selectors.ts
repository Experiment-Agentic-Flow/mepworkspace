import { createSelector } from '@ngrx/store';
import { getContentListManagementState } from '../content-list-management.reducer';

export const getListItemState = createSelector(getContentListManagementState, (state) => state.listItems);

export const getIsAddItemSpinnerVisible = createSelector(getListItemState, (state) => state.isAddItemSpinnerVisible);

export const getSanitizedItemsCount = createSelector(getListItemState, (state) => state.sanitizedCount);

export const getIsSanitizedItemChanged = createSelector(getListItemState, (state) => state.isSanitizedItemChanged);
