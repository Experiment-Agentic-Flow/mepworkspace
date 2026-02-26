import { TopBarElements, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import * as NavigationActions from './navigation.actions';
import { NavigationState, initialState, reducer } from './navigation.reducer';
import { Action } from '@ngrx/store';

describe('Navigation Reducer', () => {
  describe('valid Navigation actions', () => {
    it('setMenuType should set menuType and isMenuTypeLoaded', () => {
      const action = NavigationActions.setMenuType({ menuType: 'Home' });
      const result: NavigationState = reducer(initialState, action);

      expect(result.isMenuTypeLoaded).toBe(true);
      expect(result.menuType).toBe('Home');
    });

    it('setTopbarElements should set topbarElements and isTopbarElementsLoaded', () => {
      const topbarElements: TopBarElements = {
        isToggleAndTitleHidden: false,
        isApplicationIconInteractive: true,
        isGainsightHidden: false,
        isUserSettingsHidden: false,
      };
      const action = NavigationActions.setTopbarElements({ topbarElements: topbarElements });
      const result: NavigationState = reducer(initialState, action);

      expect(result.isTopbarElementsLoaded).toBe(true);
      expect(result.topbarElements).toBe(topbarElements);
    });

    it('setActiveMenu should set activeMenu', () => {
      const activeMenu = ['menuEstimates'];
      const action = NavigationActions.setActiveMenu({ activeMenu });
      const result: NavigationState = reducer(initialState, action);

      expect(result.activeMenu).toBe(activeMenu);
    });

    it('setIsSidebarExpanded should set isSidebarExpanded', () => {
      const action = NavigationActions.setIsSidebarExpanded({ isSidebarExpanded: false });
      const result: NavigationState = reducer(initialState, action);

      expect(result.isSidebarExpanded).toBe(false);
      expect(result.isSidebarExpandedOverride).toBe(false);
    });

    it('setIsSidebarShown should set isSidebarShown and isSidebarShownLoaded', () => {
      const action = NavigationActions.setIsSidebarShown({ isSidebarShown: true });
      const result: NavigationState = reducer(initialState, action);

      expect(result.isSidebarShown).toBe(true);
      expect(result.isSidebarShownLoaded).toBe(true);
    });

    it('setShouldChangeExpanded should set shouldChangeExpanded', () => {
      const action = NavigationActions.setShouldChangeExpanded({ shouldChangeExpanded: true });
      const result: NavigationState = reducer(initialState, action);

      expect(result.shouldChangeExpanded).toBe(true);
    });

    it('setTitle should set title', () => {
      const title = 'HCUI title in spec';
      const action = NavigationActions.setTitle({ title: title });
      const result: NavigationState = reducer(initialState, action);

      expect(result.title).toBe(title);
    });

    it('setHomeRoute should set homeRoute', () => {
      const homeRoute = 'http:/4200/estimates';
      const action = NavigationActions.setHomeRoute({ homeRoute: homeRoute });
      const result: NavigationState = reducer(initialState, action);

      expect(result.homeRoute).toBe(homeRoute);
    });

    it('setUserSettingsPopover should set isUserSettingsPopoverVisible', () => {
      const action = NavigationActions.setUserSettingsPopover({ isUserSettingsPopoverVisible: true });
      const result: NavigationState = reducer(initialState, action);

      expect(result.isUserSettingsPopoverVisible).toBe(true);
    });

    it('toggleUserSettingsPopover should set isUserSettingsPopoverVisible=!initialState.isUserSettingsPopoverVisible', () => {
      const action = NavigationActions.toggleUserSettingsPopover();
      const result: NavigationState = reducer(initialState, action);

      expect(result.isUserSettingsPopoverVisible).toBe(true);
    });

    it('toggleUserSettingsPopover should set isUserSettingsPopoverVisible boolean to next value', () => {
      const action = NavigationActions.setUserSettingsPopover({ isUserSettingsPopoverVisible: true });
      const partialState = reducer(initialState, action);
      const action2 = NavigationActions.toggleUserSettingsPopover();
      const result: NavigationState = reducer(partialState, action2);

      expect(result.isUserSettingsPopoverVisible).toBe(false);
    });

    it('setGainsightPopover should set isGainsightBotPopoverVisible', () => {
      const action = NavigationActions.setGainsightPopover({ isGainsightBotPopoverVisible: true });
      const result: NavigationState = reducer(initialState, action);

      expect(result.isGainsightBotPopoverVisible).toBe(true);
    });

    it('setUserSettings should set userSettings', () => {
      const userSettings: UserSetting[] = [
        {
          id: '1',
          link: 'localhost:4200/companysettings',
          description: 'User company settings',
          isVisible: true,
        },
        { id: '2', link: 'localhost:4200/customers', description: 'Application customers', isVisible: false },
      ];
      const action = NavigationActions.setUserSettings({ userSettings: userSettings });
      const result: NavigationState = reducer(initialState, action);

      expect(result.userSettings.length).toBe(2);
      expect(result.userSettings).toBe(userSettings);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('setSupportAssistantContext action', () => {
    it('should set both applicationName and isTrimbleAssistantVisible', () => {
      const applicationName = 'TestApp';
      const isTrimbleAssistantVisible = true;
      const action = NavigationActions.setSupportAssistantContext({ applicationName, isTrimbleAssistantVisible });
      const result: NavigationState = reducer(initialState, action);

      expect(result.applicationName).toEqual(applicationName);
      expect(result.isTrimbleAssistantVisible).toBe(true);
    });

    it('should update both values correctly', () => {
      const applicationName = 'NewApp';
      const isTrimbleAssistantVisible = false;
      const action = NavigationActions.setSupportAssistantContext({ applicationName, isTrimbleAssistantVisible });
      const result: NavigationState = reducer(
        { ...initialState, applicationName: 'OldApp', isTrimbleAssistantVisible: true },
        action
      );

      expect(result.applicationName).toEqual('NewApp');
      expect(result.isTrimbleAssistantVisible).toBe(false);
    });
  });
});
