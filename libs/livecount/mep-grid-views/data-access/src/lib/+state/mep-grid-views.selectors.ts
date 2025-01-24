import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MEP_GRID_VIEWS_FEATURE_KEY, ViewsState } from './mep-grid-views.reducer';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

export const mepGridViewsState = createFeatureSelector<ViewsState>(MEP_GRID_VIEWS_FEATURE_KEY);

export const isPopupVisible = createSelector(mepGridViewsState, (state: ViewsState) => state.createViewPopupVisible);

export const getViews = createSelector(mepGridViewsState, (state: ViewsState) => {
  return state.defaultView ? [state.defaultView, ...state.views] : state.views;
});

export const getViewById = (viewId: string) =>
    createSelector(getViews, (views: View[]) => views.find(view => view.id === viewId));

export const getSelectedView = createSelector([mepGridViewsState, getViews], (state: ViewsState, views: View[]) =>
  views.find((view) => view.id === state.selectedViewId)
);

export const getSelectedViewGridConfig = createSelector(getSelectedView, (state: View) => state?.gridConfig);

export const getIsApplicationSettingsGroupExists = createSelector(mepGridViewsState, (state: ViewsState) => state.isApplicationSettingsGroupExists);

export const isGridViewUpdated = createSelector(mepGridViewsState, (state: ViewsState) => state.gridViewUpdated);

export const getDefaultView = createSelector(mepGridViewsState, (state: ViewsState) => state.defaultView);
