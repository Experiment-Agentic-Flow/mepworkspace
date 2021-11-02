import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AUTOCOUNT_FEATURE_KEY, AutocountState, AutocountPartialState, autocountAdapter } from './autocount.reducer';

const getAutocountState = createFeatureSelector<AutocountPartialState, AutocountState>(AUTOCOUNT_FEATURE_KEY);

export const getActiveDrawingSearches = createSelector(getAutocountState, (state) => state.activeDrawingSearches);
