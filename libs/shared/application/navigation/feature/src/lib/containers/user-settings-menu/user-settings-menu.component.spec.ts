import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockProvider, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { NAVIGATION_STATE_SERVICE } from '../../application-services/state.service';
import { UserSettingsMenuComponent } from './user-settings-menu.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { ApplicationRef, provideZoneChangeDetection, signal, WritableSignal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserProfileFeatureConfigService } from '@hcworkspace/shared/user-profile/feature';

describe('UserSettingsMenuComponent', () => {
  let component: UserSettingsMenuComponent;
  let fixture: ComponentFixture<UserSettingsMenuComponent>;
  let navigationFacade: NavigationFacade;
  let mockFeatureFlagsApi: FeatureFlagsApi;
  let mockUserProfileFeatureConfigService: UserProfileFeatureConfigService;
  let useNewUserProfilePanelSignal: WritableSignal<boolean>;

  beforeEach(() => {
    navigationFacade = MockService(NavigationFacade);
    spyOnAllFunctions(navigationFacade);
    navigationFacade.isGainsightBotPopoverVisible$ = EMPTY;
    navigationFacade.isUserSettingsPopoverVisible$ = EMPTY;
    navigationFacade.topbarElements$ = EMPTY;
    navigationFacade.userSettings$ = EMPTY;

    mockFeatureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
    });

    useNewUserProfilePanelSignal = signal(true);
    mockUserProfileFeatureConfigService = MockService(UserProfileFeatureConfigService, {
      useNewUserProfilePanel: useNewUserProfilePanelSignal,
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [UserSettingsMenuComponent, MockComponent(DxTooltipComponent)],
      providers: [
        {
          provide: NAVIGATION_STATE_SERVICE,
          useValue: MockProvider(NAVIGATION_STATE_SERVICE, {
            isAuthenticated$: EMPTY,
            canSignOut$: EMPTY,
            userName$: EMPTY,
            companyName$: EMPTY,
            menuOptions$: EMPTY,
            logout: jest.fn(),
            getHeaderIcon: jest.fn(),
          }),
        },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi },
        { provide: UserProfileFeatureConfigService, useValue: mockUserProfileFeatureConfigService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(UserSettingsMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  it('should set gainsight observables to undefined when topbarElements is undefined', () => {
    navigationFacade.topbarElements$ = of(undefined);

    initComponent();

    const emits = [];
    component.isGainsightHidden$.subscribe((isGainsightHidden) => emits.push(isGainsightHidden));
    component.isUserSettingsHidden$.subscribe((isUserSettingsHidden) => emits.push(isUserSettingsHidden));

    expect(emits[0]).toEqual(undefined);
    expect(emits[1]).toEqual(undefined);
  });

  it('should set isGainsightBotPopoverVisible with value from state', () => {
    navigationFacade.isGainsightBotPopoverVisible$ = of(true);

    initComponent();

    expect(component.isGainsightPopoverVisible).toEqual(true);
  });

  it('should set isUserSettingsPopoverVisible with value from state', () => {
    navigationFacade.isUserSettingsPopoverVisible$ = of(true);

    initComponent();

    expect(component.isUserSettingsPopoverVisible).toEqual(true);
  });

  [true, false].forEach((canSignOut) => {
    it(`should set canSignOut with value from state = "${canSignOut}"`, (done) => {
      const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
      stateService.canSignOut$ = of(canSignOut);

      initComponent();

      component.canSignOut$.subscribe((signOut) => {
        expect(signOut).toEqual(canSignOut);
        done();
      });
    });
  });

  [true, false].forEach((useNewUserProfilePanel) => {
    it(`should set useNewUserProfilePanel with value from signal = "${useNewUserProfilePanel}"`, () => {
      useNewUserProfilePanelSignal.set(useNewUserProfilePanel);

      initComponent();

      expect(component.useNewUserProfilePanel()).toEqual(useNewUserProfilePanel);
    });
  });

  it('should set gainsight observables with values from navigation state', () => {
    navigationFacade.topbarElements$ = of({
      isGainsightHidden: true,
      isUserSettingsHidden: true,
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: true,
    });

    initComponent();

    const emits = [];
    component.isGainsightHidden$.subscribe((isGainsightHidden) => emits.push(isGainsightHidden));
    component.isUserSettingsHidden$.subscribe((isUserSettingsHidden) => emits.push(isUserSettingsHidden));

    expect(emits[0]).toEqual(true);
    expect(emits[1]).toEqual(true);
  });

  it('should set clickedInside to true when clickedInside() is called', () => {
    initComponent();

    component.clickInside();

    expect(component.clickedInside).toBeTruthy();
  });

  it('should set clickedInside to false when clickout() is called', () => {
    initComponent();
    component.clickedInside = true;

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
  });

  it('should set clickedInside and dispatch actions when clickout() is called and clickedInside is false', () => {
    initComponent();
    component.clickedInside = false;

    fixture.detectChanges();
    component.isUserSettingsPopoverVisible = true;
    component.isGainsightPopoverVisible = true;
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
    expect(navigationFacade.setUserSettingsPopover).toHaveBeenCalledWith(false);
    expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
  });

  it('should set clickedInside and not dispatch actions when clickout() is called and clickedInside is false and popovers are already hidden', () => {
    initComponent();
    component.clickedInside = false;

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();

    expect(navigationFacade.setUserSettingsPopover).not.toHaveBeenCalled();
    expect(navigationFacade.setGainsightPopover).not.toHaveBeenCalled();
  });

  it('should set clickedInside and not dispatch actions when clickout() is called and clickedInside is true', () => {
    initComponent();
    component.clickedInside = true;

    fixture.detectChanges();
    component.clickout();

    expect(component.clickedInside).toBeFalsy();
    expect(navigationFacade.setUserSettingsPopover).not.toHaveBeenCalled();
    expect(navigationFacade.setGainsightPopover).not.toHaveBeenCalled();
  });

  it('should logout using the state service logout method when dialog is confirmed', () => {
    initComponent();
    fixture.detectChanges();

    const confirmSpy = (component.dialogFns.custom = jest.fn().mockReturnValue({
      show() {
        return Promise.resolve(true);
      },
    }));
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.logout = jest.fn();

    component.logout();

    return Promise.resolve().then(() => {
      expect(confirmSpy).toHaveBeenCalled();
      expect(stateService.logout).toHaveBeenCalled();
    });
  });

  it('should add the sign-out-modal class to the modal when logout is called', async () => {
    initComponent();

    component.dialogFns.custom = jest.fn().mockReturnValue({
      show() {
        return Promise.resolve(true);
      },
    });

    const mockModalElement = document.createElement('div');
    jest.spyOn(document, 'querySelector').mockReturnValue(mockModalElement);

    component.logout();

    await TestBed.inject(ApplicationRef).whenStable();

    expect(mockModalElement.classList.contains('sign-out-modal')).toBe(true);
  });

  it('should not logout using the state service logout method when dialog is canceled', () => {
    initComponent();

    const confirmSpy = (component.dialogFns.custom = jest.fn().mockReturnValue({
      show() {
        return Promise.resolve(false);
      },
    }));
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.logout = jest.fn();

    component.logout();

    return Promise.resolve().then(() => {
      expect(confirmSpy).toHaveBeenCalled();
      expect(stateService.logout).not.toHaveBeenCalled();
    });
  });

  it('should toggle the popover and close gainsight when feature flag is disabled', () => {
    (mockFeatureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(false));

    initComponent();
    component.togglePopover();
    fixture.detectChanges();

    expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
    expect(navigationFacade.toggleUserSettingsPopover).toHaveBeenCalled();
    expect(component.isProfilePanelOpen()).toBe(false);
  });

  it('should set navSettingsIcons', () => {
    initComponent();
    component.navSettingsIconsVisible = true;
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    const navSettingsIconsSubject = new BehaviorSubject<{ path: string; name: string }[]>([]);
    stateService.getNavSettingsIcons = jest.fn().mockReturnValue(navSettingsIconsSubject);

    component.ngOnInit();

    expect(stateService.getNavSettingsIcons).toHaveBeenCalled();
  });

  it('should handle iconClick', () => {
    initComponent();
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.iconClick = jest.fn();

    component.iconClick('cart');

    expect(stateService.iconClick).toHaveBeenCalled();
  });

  describe('onClickTrimbleAssistant', () => {
    it('should toggle isTrimbleAssistantPopUpVisible from false to true', () => {
      initComponent();
      component.isTrimbleAssistantPopUpVisible = false;

      component.onClickTrimbleAssistant();

      expect(component.isTrimbleAssistantPopUpVisible).toBe(true);
    });

    it('should toggle isTrimbleAssistantPopUpVisible from true to false', () => {
      initComponent();
      component.isTrimbleAssistantPopUpVisible = true;

      component.onClickTrimbleAssistant();

      expect(component.isTrimbleAssistantPopUpVisible).toBe(false);
    });

    it('should close profile panel when it is open', () => {
      initComponent();
      component.isProfilePanelOpen.set(true);

      component.onClickTrimbleAssistant();

      expect(component.isProfilePanelOpen()).toBe(false);
    });

    it('should not affect profile panel when it is already closed', () => {
      initComponent();
      component.isProfilePanelOpen.set(false);

      component.onClickTrimbleAssistant();

      expect(component.isProfilePanelOpen()).toBe(false);
    });
  });
  describe('closeTrimbleAssistantPopUp', () => {
    it('should set isTrimbleAssistantPopUpVisible to false when called', () => {
      initComponent();
      component.isTrimbleAssistantPopUpVisible = true;

      component.closeTrimbleAssistantPopUp();

      expect(component.isTrimbleAssistantPopUpVisible).toBe(false);
    });
  });

  describe('profile panel', () => {
    describe('when feature flag is enabled', () => {
      beforeEach(() => {
        (mockFeatureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(true));
      });

      it('should use old panel when useNewUserProfilePanel signal is false', () => {
        useNewUserProfilePanelSignal.set(false);

        initComponent();
        component.togglePopover();

        expect(component.isProfilePanelOpen()).toBe(false);
        expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
        expect(navigationFacade.toggleUserSettingsPopover).toHaveBeenCalled();
      });

      it('should open new profile panel when useNewUserProfilePanel signal is true', () => {
        useNewUserProfilePanelSignal.set(true);

        initComponent();
        component.isProfilePanelOpen.set(false);

        component.togglePopover();

        expect(component.isProfilePanelOpen()).toBe(true);
        expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
        expect(navigationFacade.toggleUserSettingsPopover).not.toHaveBeenCalled();
      });

      it('should open profile panel when togglePopover is called and panel is closed', () => {
        initComponent();
        component.isProfilePanelOpen.set(false);

        component.togglePopover();

        expect(component.isProfilePanelOpen()).toBe(true);
        expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
        expect(navigationFacade.toggleUserSettingsPopover).not.toHaveBeenCalled();
      });

      it('should close profile panel when togglePopover is called and panel is already open', () => {
        initComponent();
        component.isProfilePanelOpen.set(true);

        component.togglePopover();

        expect(component.isProfilePanelOpen()).toBe(false);
        expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
        expect(navigationFacade.toggleUserSettingsPopover).not.toHaveBeenCalled();
      });

      it('should open profile panel when toggleProfilePanelVisibility is called and panel is closed', () => {
        initComponent();
        component.isProfilePanelOpen.set(false);

        component.toggleProfilePanelVisibility();

        expect(component.isProfilePanelOpen()).toBe(true);
      });

      it('should close profile panel when toggleProfilePanelVisibility is called and panel is open', () => {
        initComponent();
        component.isProfilePanelOpen.set(true);

        component.toggleProfilePanelVisibility();

        expect(component.isProfilePanelOpen()).toBe(false);
      });

      it('should close profile panel when closeProfilePanel is called', () => {
        initComponent();
        component.isProfilePanelOpen.set(true);

        component.closeProfilePanel();

        expect(component.isProfilePanelOpen()).toBe(false);
      });

      it('should close profile panel in closeAllPopups when panel is open', () => {
        initComponent();
        component.isProfilePanelOpen.set(true);

        component.closeAllPopups();

        expect(component.isProfilePanelOpen()).toBe(false);
      });
    });

    describe('when feature flag is disabled', () => {
      beforeEach(() => {
        (mockFeatureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(false));
      });

      it('should not open profile panel when togglePopover is called', () => {
        initComponent();

        component.togglePopover();

        expect(component.isProfilePanelOpen()).toBe(false);
        expect(navigationFacade.setGainsightPopover).toHaveBeenCalledWith(false);
        expect(navigationFacade.toggleUserSettingsPopover).toHaveBeenCalled();
      });
    });
  });
});
