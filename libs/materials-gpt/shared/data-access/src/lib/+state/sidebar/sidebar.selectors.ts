import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SIDEBAR_FEATURE_KEY, SidebarState } from './sidebar.reducer';

export const selectSidebarState = createFeatureSelector<SidebarState>(SIDEBAR_FEATURE_KEY);

const getToggleSidebar = createSelector(selectSidebarState, (state) => state.toggleSidebar);

export const sidebarQuery = {
  getToggleSidebar,
};
