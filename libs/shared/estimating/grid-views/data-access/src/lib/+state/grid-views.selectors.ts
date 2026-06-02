import { createFeatureSelector, createSelector } from '@ngrx/store';
import { GRID_VIEWS_FEATURE_KEY, GridViewsSlice, ViewsState, initialGridViewsSlice } from './grid-views.reducer';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';

export const gridViewsState = createFeatureSelector<ViewsState>(GRID_VIEWS_FEATURE_KEY);

// ── Global selectors ─────────────────────────────────────────────────────────
export const isPopupVisible = createSelector(gridViewsState, (state) => state.createViewPopupVisible);

// ── Per-grid slice ────────────────────────────────────────────────────────────
export const selectGridSlice = (gridId?: string) =>
  createSelector(gridViewsState, (state): GridViewsSlice => state.grids[gridId ?? ''] ?? initialGridViewsSlice);

// ── Derived selectors ─────────────────────────────────────────────────────────

export const getViews = (gridId?: string) =>
  createSelector(selectGridSlice(gridId), (slice): View[] =>
    slice.defaultView ? [slice.defaultView, ...slice.views] : slice.views
  );

export const getViewById = (gridId?: string, viewId?: string) =>
  createSelector(getViews(gridId), (views) => views.find((v) => v.id === viewId));

export const getSelectedView = (gridId?: string) =>
  createSelector(selectGridSlice(gridId), getViews(gridId), (slice, views): View | undefined =>
    views.find((v) => v.id === slice.selectedViewId)
  );

export const getSelectedViewGridConfig = (gridId?: string) =>
  createSelector(getSelectedView(gridId), (view) => view?.gridConfig);

export const getIsApplicationSettingsGroupExists = (gridId?: string) =>
  createSelector(selectGridSlice(gridId), (slice) => slice.isApplicationSettingsGroupExists);

export const isGridViewUpdated = (gridId?: string) =>
  createSelector(selectGridSlice(gridId), (slice) => slice.gridViewUpdated);

export const getDefaultView = (gridId?: string) =>
  createSelector(selectGridSlice(gridId), (slice) => slice.defaultView);
