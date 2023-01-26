import { createSelector } from '@ngrx/store';
import { ContentSearchState } from '../content-search.reducer';

export const filterState = (state: ContentSearchState) => state.resultFilter;

export const getIsResultFiltersLoading = createSelector(filterState, (state) => state.isResultFiltersLoading);

export const getResultFilterPanelOpen = createSelector(filterState, (state) => state.isPanelOpen);

export const getResultFilterCategories = createSelector(filterState, (state) => state.filterCategories);

export const getSelectedResultFilterCategories = createSelector(filterState, (state) => state.selectedFilterCategories);
