import { createFeatureSelector, createSelector } from '@ngrx/store';
import { VIEWS_FEATURE_KEY, ViewsState } from './views.reducer';

const getViewsState = createFeatureSelector<ViewsState>(VIEWS_FEATURE_KEY);
const getViewsLoaded = createSelector(getViewsState, (state: ViewsState) => state.loaded);
const getAllViews = createSelector(getViewsState, (state: ViewsState) => state.views);

export const viewsQuery = {
    getViewsLoaded,
    getAllViews
}
