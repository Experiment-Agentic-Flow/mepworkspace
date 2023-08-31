import { createFeatureSelector, createSelector } from '@ngrx/store';
import { MEP_GRID_VIEWS_FEATURE_KEY, ViewsState } from './mep-grid-views.reducer';

export const selectMepGridViewsState = createFeatureSelector<ViewsState>(MEP_GRID_VIEWS_FEATURE_KEY);

export const isPopupVisible = createSelector(selectMepGridViewsState, (state: ViewsState) => state.createViewPopupVisible);