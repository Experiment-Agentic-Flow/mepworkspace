import { createFeatureSelector, createSelector } from '@ngrx/store';
import { GRID_VIEWS_FEATURE_KEY, ViewsState } from './grid-views.reducer';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

export const gridViewsState = createFeatureSelector<ViewsState>(GRID_VIEWS_FEATURE_KEY);

export const isPopupVisible = createSelector(gridViewsState, (state: ViewsState) => state.createViewPopupVisible);

export const getViews = createSelector(gridViewsState, (state: ViewsState) => {
  return state.defaultView ? [state.defaultView, ...state.views] : state.views;
});

export const getViewById = (viewId: string) =>
    createSelector(getViews, (views: View[]) => views.find(view => view.id === viewId));

export const getSelectedView = createSelector([gridViewsState, getViews], (state: ViewsState, views: View[]) =>
  views.find((view) => view.id === state.selectedViewId)
);

export const getSelectedViewGridConfig = createSelector(getSelectedView, (state: View) => state?.gridConfig);

export const getIsApplicationSettingsGroupExists = createSelector(gridViewsState, (state: ViewsState) => state.isApplicationSettingsGroupExists);

export const isGridViewUpdated = createSelector(gridViewsState, (state: ViewsState) => state.gridViewUpdated);

export const getDefaultView = createSelector(gridViewsState, (state: ViewsState) => state.defaultView);
