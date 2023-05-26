import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CONTENT_TOOLS_FEATURE_KEY, ContentToolsState } from './content-tools.reducer';

// Lookup the 'ContentTools' feature state managed by NgRx
export const selectContentToolsState = createFeatureSelector<ContentToolsState>(CONTENT_TOOLS_FEATURE_KEY);

export const isRowClicked = createSelector(selectContentToolsState, (state) => state.rowClickEditComponent);
