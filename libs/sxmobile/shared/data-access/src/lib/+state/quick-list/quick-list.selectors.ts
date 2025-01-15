import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QUICK_LIST_FEATURE_KEY, SxmobileQuickListState } from './quick-list.reducer';

// Lookup the 'Quick List' feature state managed by NgRx
export const getQuickListState = createFeatureSelector<SxmobileQuickListState>(QUICK_LIST_FEATURE_KEY);
const getQuickLists = createSelector(getQuickListState, (state) => state?.quickLists);
const getActiveQuickList = createSelector(getQuickListState, (state) => state.activeQuickList);

export const quickListQuery = {
  getQuickLists,
  getActiveQuickList,
};
