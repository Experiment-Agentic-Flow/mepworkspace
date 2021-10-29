import { createFeatureSelector, createSelector } from '@ngrx/store';
import { NavigationState, NAVIGATION_FEATURE_KEY } from './navigation.reducer';

// Lookup the 'Navigation' feature state managed by NgRx
export const getNavigationState = createFeatureSelector<NavigationState>(NAVIGATION_FEATURE_KEY);

export const getMenuType = createSelector(getNavigationState, (state: NavigationState) => state.menuType);

export const getTopbarElements = createSelector(getNavigationState, (state: NavigationState) => state.topbarElements);

export const getActiveMenu = createSelector(getNavigationState, (state: NavigationState) => state.activeMenu);

export const getIsSidebarExpanded = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isSidebarExpanded
);

export const getIsSidebarShown = createSelector(getNavigationState, (state: NavigationState) => state.isSidebarShown);

export const getTitle = createSelector(getNavigationState, (state: NavigationState) => state.title);

export const getHomeRoute = createSelector(getNavigationState, (state: NavigationState) => state.homeRoute);

export const getShouldChangeExpanded = createSelector(
  getNavigationState,
  (state: NavigationState) => state.shouldChangeExpanded
);

export const getIsUserSettingsPopoverVisible = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isUserSettingsPopoverVisible
);

export const getIsGainsightBotPopoverVisible = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isGainsightBotPopoverVisible
);

export const getUserSettings = createSelector(getNavigationState, (state: NavigationState) => state.userSettings);

export const getIsMenuTypeLoaded = createSelector(getNavigationState, (state: NavigationState) => state.isMenuTypeLoaded);

export const getIsTopbarElementsLoaded = createSelector(getNavigationState, (state: NavigationState) => state.isTopbarElementsLoaded);

export const getIsSidebarShownLoaded = createSelector(getNavigationState, (state: NavigationState) => state.isSidebarShownLoaded);


