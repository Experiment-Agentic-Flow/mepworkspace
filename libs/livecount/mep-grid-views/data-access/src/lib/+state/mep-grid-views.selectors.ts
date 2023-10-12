import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MEP_GRID_VIEWS_FEATURE_KEY, ViewsState } from './mep-grid-views.reducer';

export const mepGridViewsState = createFeatureSelector<ViewsState>(MEP_GRID_VIEWS_FEATURE_KEY);

export const isPopupVisible = createSelector(mepGridViewsState, (state: ViewsState) => state.createViewPopupVisible);

export const getViews = createSelector(mepGridViewsState, (state: ViewsState) => state.views);

export const getSelectedView = createSelector(mepGridViewsState, (state: ViewsState) => state.selectedView);

export const getCreatedView = createSelector(mepGridViewsState, (state: ViewsState) => state.createdView);

export const getSelectedViewGridConfig = createSelector(mepGridViewsState, (state: ViewsState) => state.selectedView?.gridConfig);

export const getIsApplicationSettingsGroupExists = createSelector(mepGridViewsState, (state: ViewsState) => state.isApplicationSettingsGroupExists);

export const isGridViewUpdated = createSelector(mepGridViewsState, (state: ViewsState) => state.gridViewUpdated);

export const getDeletedView = createSelector(mepGridViewsState, (state: ViewsState) => state.deletedView);