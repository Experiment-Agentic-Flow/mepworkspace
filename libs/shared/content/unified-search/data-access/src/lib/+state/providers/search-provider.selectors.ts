import { createSelector } from '@ngrx/store';
import { ContentSearchState } from '../content-search.reducer';

export const providerState = (state: ContentSearchState) => state.providers;

export const getSearchProviders = createSelector(providerState, (state) => state.searchProviders);

export const getSelectedProvider = createSelector(providerState, (state) => state.selectedProviderId);
