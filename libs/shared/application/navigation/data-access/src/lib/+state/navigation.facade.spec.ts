import { TestBed } from '@angular/core/testing';
import { TopBarElements, UserSetting } from '@hcworkspace/shared/application/navigation/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as NavigationActions from './navigation.actions';
import { NavigationFacade } from './navigation.facade';
import { NavigationPartialState, NavigationState } from './navigation.reducer';
import { navigationQuery } from './navigation.selectors';

describe('NavigationFacade', () => {
  const initialState: NavigationState = {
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
    applicationName: 'DefaultApp',
  };

  let store: MockStore<NavigationPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        NavigationFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<NavigationPartialState>;
  });

  it('menuType$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getMenuType) {
        return of('Home');
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let menyType;
    facade.menuType$.subscribe((receivedMenuType) => (menyType = receivedMenuType));
    expect(menyType).toEqual('Home');
  });

  it('topbarElements$ is updated with the status from the store', () => {
    const expectedTopbarElements: TopBarElements = {
      isToggleAndTitleHidden: false,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: false,
    };
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getTopbarElements) {
        return of(expectedTopbarElements);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let topbarElements;
    facade.topbarElements$.subscribe((receivedTopbarElements) => (topbarElements = receivedTopbarElements));
    expect(topbarElements).toEqual(expectedTopbarElements);
  });

  it('activeMenu$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getActiveMenu) {
        return of('menuCloseout');
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let activeMenu;
    facade.activeMenu$.subscribe((receivedActiveMenu) => (activeMenu = receivedActiveMenu));
    expect(activeMenu).toEqual('menuCloseout');
  });

  it('isSidebarExpanded$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getIsSidebarExpanded) {
        return of(true);
      }
      if (selector === navigationQuery.getIsSidebarExpandedOverride) {
        return of(false);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let isSidebarExpanded;
    facade.isSidebarExpanded$.subscribe((receivedStatus) => (isSidebarExpanded = receivedStatus));
    expect(isSidebarExpanded).toEqual(true);
    let isSidebarExpandedOverride;
    facade.isSidebarExpandedOverride$.subscribe((receivedStatus) => (isSidebarExpandedOverride = receivedStatus));
    expect(isSidebarExpandedOverride).toEqual(false);
  });

  it('isSidebarShown$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getIsSidebarShown) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let isSidebarShown;
    facade.isSidebarShown$.subscribe((receivedStatus) => (isSidebarShown = receivedStatus));
    expect(isSidebarShown).toEqual(true);
  });

  it('title$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getTitle) {
        return of('title');
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let title;
    facade.title$.subscribe((receivedTitle) => (title = receivedTitle));
    expect(title).toEqual('title');
  });

  it('homeRoute$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getHomeRoute) {
        return of('');
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let homeRoute;
    facade.homeRoute$.subscribe((received) => (homeRoute = received));
    expect(homeRoute).toEqual('');
  });

  it('shouldChangeExpanded$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getShouldChangeExpanded) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let shouldChangeExpanded;
    facade.shouldChangeExpanded$.subscribe((receivedStatus) => (shouldChangeExpanded = receivedStatus));
    expect(shouldChangeExpanded).toEqual(true);
  });

  it('userSettings$ is updated with the status from the store', () => {
    const expectedUserSettings: UserSetting[] = [
      {
        id: 'graphicalTakeoffSettingsMenuLink',
        link: '/settings',
        description: 'Graphical Takeoff Settings',
        isVisible: true,
      },
    ];
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getUserSettings) {
        return of(expectedUserSettings);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let userSettings;
    facade.userSettings$.subscribe((receivedUserSettings) => (userSettings = receivedUserSettings));
    expect(userSettings).toEqual(expectedUserSettings);
  });

  it('isMenuTypeLoaded$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getIsMenuTypeLoaded) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let isMenuTypeLoaded;
    facade.isMenuTypeLoaded$.subscribe((receivedStatus) => (isMenuTypeLoaded = receivedStatus));
    expect(isMenuTypeLoaded).toEqual(true);
  });

  it('isTopbarElementsLoaded$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getIsTopbarElementsLoaded) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let isTopbarElementsLoaded;
    facade.isTopbarElementsLoaded$.subscribe((receivedStatus) => (isTopbarElementsLoaded = receivedStatus));
    expect(isTopbarElementsLoaded).toEqual(true);
  });

  it('isSidebarShownLoaded$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getIsSidebarShownLoaded) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let isSidebarShownLoaded;
    facade.isSidebarShownLoaded$.subscribe((receivedStatus) => (isSidebarShownLoaded = receivedStatus));
    expect(isSidebarShownLoaded).toEqual(true);
  });

  it('isUserSettingsPopoverVisible$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getIsUserSettingsPopoverVisible) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let isUserSettingsPopoverVisible;
    facade.isUserSettingsPopoverVisible$.subscribe((receivedStatus) => (isUserSettingsPopoverVisible = receivedStatus));
    expect(isUserSettingsPopoverVisible).toEqual(true);
  });

  it('isGainsightBotPopoverVisible$ is updated with the status from the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === navigationQuery.getIsGainsightBotPopoverVisible) {
        return of(true);
      }
      return EMPTY;
    });
    const facade = new NavigationFacade(store);
    let isGainsightBotPopoverVisible;
    facade.isGainsightBotPopoverVisible$.subscribe((receivedStatus) => (isGainsightBotPopoverVisible = receivedStatus));
    expect(isGainsightBotPopoverVisible).toEqual(true);
  });

  it('setMenuType() should dispatch a setMenuType action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const menuType = 'Home';

    facade.setMenuType(menuType);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setMenuType({ menuType }));
  });

  it('setTopbarElements() should dispatch a setTopbarElements action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const topbarElements: TopBarElements = {
      isToggleAndTitleHidden: false,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: false,
    };

    facade.setTopbarElements(topbarElements);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setTopbarElements({ topbarElements }));
  });

  it('setActiveMenu() should dispatch a setActiveMenu action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const activeMenu: string[] = ['menuCloseout'];

    facade.setActiveMenu(activeMenu);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setActiveMenu({ activeMenu }));
  });

  it('setIsSidebarExpanded() should dispatch a setIsSidebarExpanded action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const isSidebarExpanded = true;

    facade.setIsSidebarExpanded(isSidebarExpanded);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setIsSidebarExpanded({ isSidebarExpanded }));
  });

  it('setIsSidebarShown() should dispatch a setIsSidebarShown action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const isSidebarShown = true;

    facade.setIsSidebarShown(isSidebarShown);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setIsSidebarShown({ isSidebarShown }));
  });

  it('setTitle() should dispatch a setTitle action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const title = 'title';

    facade.setTitle(title);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setTitle({ title }));
  });

  it('setHomeRoute() should dispatch a setHomeRoute action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const homeRoute = 'homeRoute';

    facade.setHomeRoute(homeRoute);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setHomeRoute({ homeRoute }));
  });

  it('setShouldChangeExpanded() should dispatch a setShouldChangeExpanded action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const shouldChangeExpanded = true;

    facade.setShouldChangeExpanded(shouldChangeExpanded);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setShouldChangeExpanded({ shouldChangeExpanded }));
  });

  it('setUserSettingsPopover() should dispatch a setUserSettingsPopover action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const isUserSettingsPopoverVisible = true;

    facade.setUserSettingsPopover(isUserSettingsPopoverVisible);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setUserSettingsPopover({ isUserSettingsPopoverVisible }));
  });

  it('setGainsightPopover() should dispatch a setGainsightPopover action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const isGainsightBotPopoverVisible = true;

    facade.setGainsightPopover(isGainsightBotPopoverVisible);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setGainsightPopover({ isGainsightBotPopoverVisible }));
  });

  it('toggleUserSettingsPopover() should dispatch a toggleUserSettingsPopover action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);

    facade.toggleUserSettingsPopover();
    const action = dispatchSpy.mock.calls[0][0];
    expect(action).toEqual(NavigationActions.toggleUserSettingsPopover());
  });

  it('setUserSettings() should dispatch a setUserSettings action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const userSettings: UserSetting[] = [
      {
        id: 'graphicalTakeoffSettingsMenuLink',
        link: '/settings',
        description: 'Graphical Takeoff Settings',
        isVisible: true,
      },
    ];

    facade.setUserSettings(userSettings);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setUserSettings({ userSettings }));
  });

  it('setTrimbleAssistantVisible() should dispatch a setTrimbleAssistantVisible action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = new NavigationFacade(store);
    const isTrimbleAssistantVisible = true;

    facade.setTrimbleAssistantVisible(isTrimbleAssistantVisible);
    const action = dispatchSpy.mock.calls[0][0];

    expect(action).toEqual(NavigationActions.setTrimbleAssistantVisible({ isTrimbleAssistantVisible }));
  });
  
  it('setApplicationName() should dispatch a setApplicationName action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const facade = new NavigationFacade(store);
    const applicationName = 'TestApp';  
    facade.setApplicationName(applicationName);
    const action = dispatchSpy.mock.calls[0][0];
    expect(action).toEqual(NavigationActions.setApplicationName({ applicationName }));
  });
});
