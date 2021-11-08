import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AutocountPartialState, AutocountState, AUTOCOUNT_FEATURE_KEY } from './autocount.reducer';

const getAutocountState = createFeatureSelector<AutocountPartialState, AutocountState>(AUTOCOUNT_FEATURE_KEY);

export const getActiveDrawingSearches = createSelector(getAutocountState, (state) => state.activeDrawingSearches);
