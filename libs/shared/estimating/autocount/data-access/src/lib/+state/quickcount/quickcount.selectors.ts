import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QUICKCOUNT_FEATURE_KEY, QuickcountPartialState, QuickcountState } from './quickcount.reducer';

const getAutocountState = createFeatureSelector<QuickcountPartialState, QuickcountState>(QUICKCOUNT_FEATURE_KEY);

export const getResults = createSelector(getAutocountState, (state) => state.results);
export const getActiveDrawingUrl = createSelector(getAutocountState, (state) => state.activeDrawingUrl);
export const getActiveDrawingFileName = createSelector(getAutocountState, (state) => state.activeDrawingFileName);
export const getActiveDrawingProcessId = createSelector(getAutocountState, (state) => state.activeDrawingProcessId);
export const getIsProcessing = createSelector(getAutocountState, (state) => state.processing);
