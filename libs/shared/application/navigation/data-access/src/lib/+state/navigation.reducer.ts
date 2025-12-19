import { TopBarElements, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import { Action, createReducer, on } from '@ngrx/store';
import * as NavigationActions from './navigation.actions';

export const NAVIGATION_FEATURE_KEY = 'navigation';

export interface NavigationState {
  menuType: string;
  topbarElements: TopBarElements;
  activeMenu: string[];
  isSidebarExpanded: boolean;
  isSidebarExpandedOverride: boolean;
  isSidebarShown: boolean;
  title: string;
  homeRoute: string;
  shouldChangeExpanded: boolean;
  isUserSettingsPopoverVisible: boolean;
  isGainsightBotPopoverVisible: boolean;
  userSettings: UserSetting[];
  isMenuTypeLoaded: boolean;
  isTopbarElementsLoaded: boolean;
  isSidebarShownLoaded: boolean;
  isTrimbleAssistantVisible: boolean;
  applicationName?: string;
}

export interface NavigationPartialState {
  readonly [NAVIGATION_FEATURE_KEY]: NavigationState;
}

export const initialState: NavigationState = {
  menuType: undefined,
  topbarElements: undefined,
  activeMenu: [],
  isSidebarExpanded: true,
  isSidebarExpandedOverride: false,
  isSidebarShown: false,
  title: undefined,
  homeRoute: '',
  shouldChangeExpanded: false,
  isUserSettingsPopoverVisible: false,
  isGainsightBotPopoverVisible: false,
  userSettings: undefined,
  isMenuTypeLoaded: false,
  isTopbarElementsLoaded: false,
  isSidebarShownLoaded: false,
  isTrimbleAssistantVisible: false,
  applicationName: undefined,
};

const navigationReducer = createReducer(
  initialState,
  on(NavigationActions.setMenuType, (state, action) => {
    return {
      ...state,
      menuType: action.menuType,
      isMenuTypeLoaded: true,
    };
  }),
  on(NavigationActions.setTopbarElements, (state, action) => {
    return {
      ...state,
      topbarElements: action.topbarElements,
      isTopbarElementsLoaded: true,
    };
  }),
  on(NavigationActions.setActiveMenu, (state, action) => {
    return {
      ...state,
      activeMenu: action.activeMenu,
    };
  }),
  on(NavigationActions.setIsSidebarExpanded, (state, action) => {
    return {
      ...state,
      isSidebarExpanded: action.isSidebarExpanded,
      isSidebarExpandedOverride: action.isSidebarExpanded,
    };
  }),
  on(NavigationActions.setIsSidebarShown, (state, action) => {
    return {
      ...state,
      isSidebarShown: action.isSidebarShown,
      isSidebarShownLoaded: true,
    };
  }),
  on(NavigationActions.setShouldChangeExpanded, (state, action) => {
    return {
      ...state,
      shouldChangeExpanded: action.shouldChangeExpanded,
    };
  }),
  on(NavigationActions.setTitle, (state, action) => {
    return {
      ...state,
      title: action.title,
    };
  }),
  on(NavigationActions.setHomeRoute, (state, action) => {
    return {
      ...state,
      homeRoute: action.homeRoute,
    };
  }),
  on(NavigationActions.setUserSettingsPopover, (state, action) => {
    return {
      ...state,
      isUserSettingsPopoverVisible: action.isUserSettingsPopoverVisible,
    };
  }),
  on(NavigationActions.toggleUserSettingsPopover, (state) => {
    return {
      ...state,
      isUserSettingsPopoverVisible: !state.isUserSettingsPopoverVisible,
    };
  }),
  on(NavigationActions.setGainsightPopover, (state, action) => {
    return {
      ...state,
      isGainsightBotPopoverVisible: action.isGainsightBotPopoverVisible,
    };
  }),
  on(NavigationActions.setUserSettings, (state, action) => {
    return {
      ...state,
      userSettings: action.userSettings,
    };
  }),
  on(NavigationActions.setTrimbleAssistantVisible, (state, action) => {
    return{
      ...state,
      isTrimbleAssistantVisible: action.isTrimbleAssistantVisible,
    }
  }),
  on(NavigationActions.setApplicationName, (state, action) => {
    return {
      ...state,
      applicationName: action.applicationName,
    };
  }),
);

export function reducer(state: NavigationState | undefined, action: Action): NavigationState {
  return navigationReducer(state, action);
}
