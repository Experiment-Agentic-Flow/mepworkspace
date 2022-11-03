import { createSelector } from '@ngrx/store';
import { ContentSearchState } from '../content-search.reducer';

export const filterState = (state: ContentSearchState) => state.resultsFilter;

export const getResultsFilterPanelOpen = createSelector(filterState, (state) => state.isPanelOpen);
