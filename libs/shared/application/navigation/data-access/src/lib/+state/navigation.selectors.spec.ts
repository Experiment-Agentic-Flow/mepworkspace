import { TopBarElements, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import { navigationQuery } from './navigation.selectors';

describe('Navigation Selectors', () => {
  let storeState;

  const enum testMenuType {
    Home = 'Home',
    Estimates = 'Estimates',
    Projects = 'Projects',
  }

  const testTopBarElements: TopBarElements = {
    isToggleAndTitleHidden: false,
    isApplicationIconInteractive: true,
    isGainsightHidden: false,
    isUserSettingsHidden: false,
  };

  const testUserSettings: UserSetting[] = [
    {
      id: '',
      link: '',
      description: '',
      isVisible: true,
    },
  ];

  beforeEach(() => {
    storeState = {
      navigation: {
        menuType: testMenuType.Home,
        topbarElements: testTopBarElements,
        activeMenu: ['test'],
        isSidebarExpanded: true,
        isSidebarExpandedOverride: false,
        isSidebarShown: false,
        title: 'test',
        homeRoute: '/test',
        shouldChangeExpanded: false,
        isUserSettingsPopoverVisible: false,
        isGainsightBotPopoverVisible: false,
        userSettings: testUserSettings,
        isMenuTypeLoaded: false,
        isTopbarElementsLoaded: false,
        isSidebarShownLoaded: false,
      },
    };
  });

  it('should return the menu type', () => {
    const result = navigationQuery.getMenuType(storeState);

    expect(result).toEqual(testMenuType.Home);
  });

  it('should return the top bar elements', () => {
    const result = navigationQuery.getTopbarElements(storeState);

    expect(result).toEqual(testTopBarElements);
  });

  it('should return the active menu', () => {
    const result = navigationQuery.getActiveMenu(storeState);

    expect(result).toEqual(['test']);
  });

  it('should return the isSidebarExpanded state', () => {
    const result = navigationQuery.getIsSidebarExpanded(storeState);

    expect(result).toBeTruthy();
  });

  it('should return the getIsSidebarExpandedOverride state', () => {
    const result = navigationQuery.getIsSidebarExpandedOverride(storeState);

    expect(result).toBeFalsy();
  });

  it('should return the isSidebarShown state', () => {
    const result = navigationQuery.getIsSidebarShown(storeState);

    expect(result).toBeFalsy();
  });

  it('should return the title', () => {
    const result = navigationQuery.getTitle(storeState);

    expect(result).toEqual('test');
  });

  it('should return the home route', () => {
    const result = navigationQuery.getHomeRoute(storeState);

    expect(result).toEqual('/test');
  });

  it('should return the shouldChangeExpanded state', () => {
    const result = navigationQuery.getShouldChangeExpanded(storeState);

    expect(result).toBeFalsy;
  });

  it('should return the isUserSettingsPopoverVisible state', () => {
    const result = navigationQuery.getIsUserSettingsPopoverVisible(storeState);

    expect(result).toBeFalsy;
  });

  it('should return the getIsGainsightBotPopoverVisible state', () => {
    const result = navigationQuery.getIsGainsightBotPopoverVisible(storeState);

    expect(result).toBeFalsy;
  });

  it('should return the user settings', () => {
    const result = navigationQuery.getUserSettings(storeState);

    expect(result).toEqual(testUserSettings);
  });

  it('should return the isMenuTypeLoaded state', () => {
    const result = navigationQuery.getIsMenuTypeLoaded(storeState);

    expect(result).toBeFalsy();
  });

  it('should return the isTopBarElementsLoaded state', () => {
    const result = navigationQuery.getIsTopbarElementsLoaded(storeState);

    expect(result).toBeFalsy();
  });

  it('should return the isSidebarShownLoaded state', () => {
    const result = navigationQuery.getIsSidebarShownLoaded(storeState);

    expect(result).toBeFalsy();
  });

  it('should return the isTrimbleAssistantVisible state', () => {
    storeState.navigation.isTrimbleAssistantVisible = true;
    let result = navigationQuery.getIsTrimbleAssistantVisible(storeState);
    expect(result).toBeTruthy();
  });

  it('should return the applicationName state', () => {
    storeState.navigation.applicationName = 'TestApp';
    let result = navigationQuery.getApplicationName(storeState);
    expect(result).toEqual('TestApp');
  });
});
