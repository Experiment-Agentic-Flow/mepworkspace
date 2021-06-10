import { createSelector } from '@ngrx/store';
import { getfeatureState } from '../content-search.reducer';

const providerState = createSelector(getfeatureState, (state) => state.providers);

export const getSearchProviders = createSelector(providerState, (state) => state.searchProviders);

export const getSelectedProvider = createSelector(providerState, (state) => state.selectedProviderId);
