import { createFeatureSelector, createSelector } from '@ngrx/store';
import { NAVIGATION_FEATURE_KEY, NavigationState } from './navigation.reducer';

// Lookup the 'Navigation' feature state managed by NgRx
const getNavigationState = createFeatureSelector<NavigationState>(NAVIGATION_FEATURE_KEY);

const getMenuType = createSelector(getNavigationState, (state: NavigationState) => state.menuType);

const getTopbarElements = createSelector(getNavigationState, (state: NavigationState) => state.topbarElements);

const getActiveMenu = createSelector(getNavigationState, (state: NavigationState) => state.activeMenu);

const getIsSidebarExpanded = createSelector(getNavigationState, (state: NavigationState) => state.isSidebarExpanded);
const getIsSidebarExpandedOverride = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isSidebarExpandedOverride
);

const getIsSidebarShown = createSelector(getNavigationState, (state: NavigationState) => state.isSidebarShown);
const getTitle = createSelector(getNavigationState, (state: NavigationState) => state.title);
const getHomeRoute = createSelector(getNavigationState, (state: NavigationState) => state.homeRoute);
const getShouldChangeExpanded = createSelector(
  getNavigationState,
  (state: NavigationState) => state.shouldChangeExpanded
);

const getIsUserSettingsPopoverVisible = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isUserSettingsPopoverVisible
);

const getIsGainsightBotPopoverVisible = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isGainsightBotPopoverVisible
);

const getUserSettings = createSelector(getNavigationState, (state: NavigationState) => state.userSettings);
const getIsMenuTypeLoaded = createSelector(getNavigationState, (state: NavigationState) => state.isMenuTypeLoaded);
const getIsTopbarElementsLoaded = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isTopbarElementsLoaded
);
const getIsSidebarShownLoaded = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isSidebarShownLoaded
);

const getIsTrimbleAssistantVisible = createSelector(
  getNavigationState,
  (state: NavigationState) => state.isTrimbleAssistantVisible
);

const getApplicationName = createSelector(
  getNavigationState,
  (state: NavigationState) => state.applicationName
);  

export const navigationQuery = {
  getMenuType,
  getTopbarElements,
  getActiveMenu,
  getIsSidebarExpanded,
  getIsSidebarExpandedOverride,
  getIsSidebarShown,
  getTitle,
  getHomeRoute,
  getShouldChangeExpanded,
  getIsUserSettingsPopoverVisible,
  getIsGainsightBotPopoverVisible,
  getUserSettings,
  getIsMenuTypeLoaded,
  getIsTopbarElementsLoaded,
  getIsSidebarShownLoaded,
  getIsTrimbleAssistantVisible,
  getApplicationName,
};
