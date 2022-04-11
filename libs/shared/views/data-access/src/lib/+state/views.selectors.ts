import { createFeatureSelector, createSelector } from '@ngrx/store';
import { VIEWS_FEATURE_KEY, ViewsState } from './views.reducer';

// Lookup the 'Views' feature state managed by NgRx
export const getViewsState = createFeatureSelector<ViewsState>(VIEWS_FEATURE_KEY);

export const getViewsLoaded = createSelector(getViewsState, (state: ViewsState) => state.loaded);

export const getAllViews = createSelector(getViewsState, (state: ViewsState) => state.views);
