import { createSelector } from '@ngrx/store';
import { ContentSearchState } from '../content-search.reducer';

export const filterState = (state: ContentSearchState) => state.resultFilter;

export const getResultFilterPanelOpen = createSelector(filterState, (state) => state.isPanelOpen);

export const getIsResultFiltersLoading = createSelector(filterState, (state) => state.isResultFiltersLoading);

export const getResultFilterCategories = createSelector(filterState, (state) => state.filterCategories);
