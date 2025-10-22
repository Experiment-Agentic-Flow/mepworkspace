import { createFeatureSelector } from '@ngrx/store';
import { SIDEBAR_FEATURE_KEY, SidebarState } from './sidebar.reducer';

export const selectSidebarState = createFeatureSelector<SidebarState>(SIDEBAR_FEATURE_KEY);

export const sidebarQuery = {};
