import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AUTOCOUNT_FEATURE_KEY, AutocountState, AutocountPartialState } from './autocount.reducer';

const getAutocountState = createFeatureSelector<AutocountPartialState, AutocountState>(AUTOCOUNT_FEATURE_KEY);

export const getActiveDrawingSearches = createSelector(getAutocountState, (state) => state.activeDrawingSearches);
export const getActiveDrawingUrl = createSelector(getAutocountState, (state) => state.activeDrawingUrl);
export const getSelectedSearchId = createSelector(getAutocountState, (state) => state.selectedSearchId);
export const isTranslationLoaded = createSelector(getAutocountState, (state) => state.isTranslationLoaded);
export const isCountedUpdated = createSelector(getAutocountState, (state) => state.isCountedUpdated);
export const getSelectedMatches = createSelector(getAutocountState, (state) => state.selectedMatches);
