import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { LiveCountMessageFacade } from '@hcworkspace/livecount/message/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {
  NavigationFacade,
  NavigationSidebarPersistenceService,
} from '@hcworkspace/shared/application/navigation/data-access';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { ConnectionInterruptedComponent } from '@hcworkspace/shared/application/network/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { provideMockStore } from '@ngrx/store/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { environment } from '../environments/environment';
import { AppComponent, SIGNALR_DISCONNECT_MESSAGE_DEBOUNCE_MS } from './app.component';
import { menuType } from './menu/menu-type';
import { LivecountConnectLicenseService } from './module-services/livecount-connect-license.service';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let aptrinsicService: AptrinsicService;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let navigationFacade: NavigationFacade;
  let projectsFacade: ProjectsFacade;
  let estimatesFacade: EstimatesFacade;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let router: Router;
  let applicationSettingsFacade: ApplicationSettingsFacade;
  let livecountMessageFacade: LiveCountMessageFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let navigationSidebarPersistenceService: NavigationSidebarPersistenceService;

  beforeEach(() => {
    applicationSettingsFacade = MockService(ApplicationSettingsFacade, {
      applicationSettings$: of({} as CompanySettings),
    });

    navigationSidebarPersistenceService = MockService(NavigationSidebarPersistenceService, {
      getSidebarState: () => of(null),
    });
    spyOnAllFunctions(navigationSidebarPersistenceService);

    aptrinsicService = MockService(AptrinsicService);
    spyOnAllFunctions(aptrinsicService);

    projectsFacade = MockService(ProjectsFacade, {
      selectedProjectId$: EMPTY,
    });
    spyOnAllFunctions(projectsFacade);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimate$: EMPTY,
    });
    spyOnAllFunctions(estimatesFacade);

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: of(false),
    });
    spyOnAllFunctions(livecountConnectLicenseService);

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      hasIdToken$: EMPTY,
      sessionToken$: EMPTY,
    });
    spyOnAllFunctions(mepAuthenticateFacade);

    navigationFacade = MockService(NavigationFacade, {
      menuType$: EMPTY,
      isMenuTypeLoaded$: EMPTY,
      isSidebarExpandedOverride$: EMPTY,
      isSidebarExpanded$: EMPTY,
    });
    spyOnAllFunctions(navigationFacade);

    livecountMessageFacade = MockService(LiveCountMessageFacade, {
      disconnected: signal(false),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });
    featureFlagsApi.flagsByGroupLoaded$ = of(true);
    featureFlagsApi.featureFlagData$ = of({} as FeatureToggleData);

    router = MockService(Router);
    spyOnAllFunctions(router);

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [AppComponent, MockComponent(LayoutComponent), MockComponent(ConnectionInterruptedComponent)],
      providers: [
        { provide: AptrinsicService, useValue: aptrinsicService },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LogRocketService, useFactory: () => MockService(LogRocketService) },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: ProjectsFacade, useValue: projectsFacade },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: Router, useValue: router },
        { provide: ApplicationSettingsFacade, useValue: applicationSettingsFacade },
        { provide: LiveCountMessageFacade, useValue: livecountMessageFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: NavigationSidebarPersistenceService, useValue: navigationSidebarPersistenceService },
        provideMockStore(),
        provideTranslocoLocale(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create the app', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should set state of sidebar to false by default when no persisted state exists', () => {
    jest.spyOn(navigationSidebarPersistenceService, 'getSidebarState').mockReturnValue(of(null));
    createComponent();
    expect(navigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(false);
  });

  [
    {
      persistedState: { isSidebarExpanded: true, isSidebarExpandedOverride: true },
      expected: true,
      description: 'expanded',
    },
    {
      persistedState: { isSidebarExpanded: false, isSidebarExpandedOverride: false },
      expected: false,
      description: 'collapsed',
    },
  ].forEach(({ persistedState, expected, description }) => {
    it(`should set state of sidebar to ${description} from persisted state`, () => {
      jest.spyOn(navigationSidebarPersistenceService, 'getSidebarState').mockReturnValue(of(persistedState));
      createComponent();
      expect(navigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(expected);
    });
  });

  it(`should have as title 'livecount'`, () => {
    expect(createComponent().title).toEqual('livecount');
  });

  it('it should set title as estimate name if the menu type is Jobs', () => {
    navigationFacade.isMenuTypeLoaded$ = of(true);
    navigationFacade.menuType$ = of(menuType.jobs);

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<Estimate>{ name: 'test-job' });

    createComponent();

    expect(navigationFacade.setTitle).toHaveBeenCalledWith('test-job');
  });

  it('it should set user settings after the translations are loaded', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(false);

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('project-Id');

    estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);

    createComponent();

    expect(navigationFacade.setUserSettings).toHaveBeenCalled();
  });

  [
    { isMenuTypeLoaded: true, menuType: menuType.jobs },
    { isMenuTypeLoaded: true, menuType: menuType.home },
  ].forEach(({ isMenuTypeLoaded, menuType }) => {
    it(`it should set title to undefined if the menu type is not set  the estimate is not selected`, () => {
      navigationFacade.isMenuTypeLoaded$ = of(isMenuTypeLoaded);
      navigationFacade.menuType$ = of(menuType);

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<Estimate>{});

      createComponent();

      expect(navigationFacade.setTitle).toHaveBeenCalledWith(undefined);
    });
  });

  describe('ngOnInit', () => {
    it('should call initLogRocket', () => {
      const logRocketService = TestBed.inject(LogRocketService);
      const initLogRocketSpy = jest.spyOn(logRocketService, 'initLogRocket');

      createComponent();
      expect(initLogRocketSpy).toHaveBeenCalled();
    });

    it('should initialize Aptrinsic', () => {
      createComponent();
      expect(aptrinsicService.initializeGainsight).toHaveBeenCalledWith(environment.aptrinsicKey);
    });

    it('should set user settings including "Invite Others to this Project" item and not include "Change Associated Project" item if the feature flag for projects is enabled, project is selected and different from NO_PROJECT and LiveCount is used from desktop application and an estimation has not been selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(false);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('project-Id');

      estimatesFacade.selectedEstimate$ = of(undefined);

      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

      createComponent();

      expect(navigationFacade.setUserSettings).toHaveBeenCalledExactlyOnceWith([
        expect.objectContaining({
          id: 'editProjectMenuOpenModal',
          description: 'settingsMenu.inviteOthersToThisProject',
          isVisible: true,
        }),
        {
          id: 'companySettingsMenuLink',
          link: '/companysettings',
          description: 'settingsMenu.companySettings',
          isVisible: true,
        },
      ]);
    });

    it('should set user settings including "Change Associated Project" item if the feature flag for projects is enabled, project is selected and different from NO_PROJECT, an estimate has been selected and LiveCount is used from desktop application', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(false);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('project-Id');

      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);

      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

      createComponent();

      expect(navigationFacade.setUserSettings).toHaveBeenCalledExactlyOnceWith([
        expect.objectContaining({
          id: 'changeAssociatedProject',
          description: 'settingsMenu.changeAssociatedProject',
          isVisible: true,
        }),
        expect.objectContaining({
          id: 'editProjectMenuOpenModal',
          description: 'settingsMenu.inviteOthersToThisProject',
          isVisible: true,
        }),
        {
          id: 'companySettingsMenuLink',
          link: '/companysettings',
          description: 'settingsMenu.companySettings',
          isVisible: true,
        },
      ]);
    });

    it('should set user settings but not include the "Invite Others to this Project" and "Change Associated Project" items if the project is not selected', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(false);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of(null);

      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);

      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

      createComponent();

      expect(navigationFacade.setUserSettings).toHaveBeenCalledExactlyOnceWith([
        {
          id: 'companySettingsMenuLink',
          link: '/companysettings',
          description: 'settingsMenu.companySettings',
          isVisible: true,
        },
      ]);
    });

    it('should set user settings but not include the "Invite Others to this Project" and "Change Associated Project" items if the project is NO_PROJECT', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(false);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of(NO_PROJECT);

      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);

      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

      createComponent();

      expect(navigationFacade.setUserSettings).toHaveBeenCalledExactlyOnceWith([
        {
          id: 'companySettingsMenuLink',
          link: '/companysettings',
          description: 'settingsMenu.companySettings',
          isVisible: true,
        },
      ]);
    });

    it('should set user settings but not include the "Invite Others to this Project" and "Change Associated Project" items if the LiveCount is not used from desktop application', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(true);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('project-Id');

      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);

      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);

      createComponent();

      expect(navigationFacade.setUserSettings).toHaveBeenCalledExactlyOnceWith([
        {
          id: 'companySettingsMenuLink',
          link: '/companysettings',
          description: 'settingsMenu.companySettings',
          isVisible: true,
        },
      ]);
    });

    it('should set user settings but not include the "Invite Others to this Project" and "Change Associated Project" items item if feature flag for projects is not enabled', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = of({ type: 'translationLoadSuccess', payload: { scope: null } } as any);

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.hasIdToken$ = of(false);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('project-Id');

      estimatesFacade.selectedEstimate$ = of({ id: 'estimate-id' } as Estimate);

      livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);

      createComponent();

      expect(navigationFacade.setUserSettings).toHaveBeenCalledExactlyOnceWith([
        {
          id: 'companySettingsMenuLink',
          link: '/companysettings',
          description: 'settingsMenu.companySettings',
          isVisible: true,
        },
      ]);
    });

    it('it should set locale based on application settings region', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<CompanySettings>{ region: 'NL' });

      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      const translocoLocaleServiceSpy = jest.spyOn(translocoLocaleService, 'setLocale');
      fixture.detectChanges();

      expect(translocoLocaleServiceSpy).toHaveBeenCalledWith('nl-NL');
    });

    it('it should set locale to en-US when unknow region is set in application settings', () => {
      const fixture = TestBed.createComponent(AppComponent);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<CompanySettings>{});

      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      const translocoLocaleServiceSpy = jest.spyOn(translocoLocaleService, 'setLocale');
      fixture.detectChanges();

      expect(translocoLocaleServiceSpy).toHaveBeenCalledWith('en-US');
    });
    [
      'LC_SupportAssistant_AccubidAnywhere',
      'LC_SupportAssistant_AccubidClassic',
      'LC_SupportAssistant_ContractMaster',
      'LC_SupportAssistant_StandAlone',
    ].forEach((flag) => {
      it(`should call NavigationFacade.setTrimbleAssistantVisible when ${flag} is true`, () => {
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flagName) => {
          if (flagName === flag) {
            return signal(true);
          }
          return signal(false);
        });

        const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        applicationSettingsFacade.applicationSettings$ = of(<CompanySettings>{ region: 'NL' });
        const fixture = TestBed.createComponent(AppComponent);
        fixture.detectChanges();

        expect(navigationFacade.setTrimbleAssistantVisible).toHaveBeenCalledWith(true);
      });
    });

    it('should not call NavigationFacade.setTrimbleAssistantVisible when all support assistant feature flags are false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<CompanySettings>{ region: 'NL' });
      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();

      expect(navigationFacade.setTrimbleAssistantVisible).not.toHaveBeenCalled();
    });

    it('should set application name to "AccubidAnywhere" when LC_SupportAssistant_AccubidAnywhere flag is true', () => {
      const featureFlagData: Partial<FeatureToggleData> = {
        LC_SupportAssistant_AccubidAnywhere: true,
      };

      featureFlagsApi.flagsByGroupLoaded$ = of(true);
      featureFlagsApi.featureFlagData$ = of(featureFlagData as FeatureToggleData);

      createComponent();

      expect(navigationFacade.setApplicationName).toHaveBeenCalledWith('AccubidAnywhere');
    });

    it('should set application name to "AccubidClassic" when LC_SupportAssistant_AccubidClassic flag is true', () => {
      const featureFlagData: Partial<FeatureToggleData> = {
        LC_SupportAssistant_AccubidClassic: true,
      };

      featureFlagsApi.flagsByGroupLoaded$ = of(true);
      featureFlagsApi.featureFlagData$ = of(featureFlagData as FeatureToggleData);

      createComponent();

      expect(navigationFacade.setApplicationName).toHaveBeenCalledWith('AccubidClassic');
    });

    it('should set application name to "ContractMaster" when LC_SupportAssistant_ContractMaster flag is true', () => {
      const featureFlagData: Partial<FeatureToggleData> = {
        LC_SupportAssistant_ContractMaster: true,
      };

      featureFlagsApi.flagsByGroupLoaded$ = of(true);
      featureFlagsApi.featureFlagData$ = of(featureFlagData as FeatureToggleData);

      createComponent();

      expect(navigationFacade.setApplicationName).toHaveBeenCalledWith('ContractMaster');
    });

    it('should set application name to "LiveCount" when LC_SupportAssistant_StandAlone flag is true', () => {
      const featureFlagData: Partial<FeatureToggleData> = {
        LC_SupportAssistant_StandAlone: true,
      };

      featureFlagsApi.flagsByGroupLoaded$ = of(true);
      featureFlagsApi.featureFlagData$ = of(featureFlagData as FeatureToggleData);

      createComponent();

      expect(navigationFacade.setApplicationName).toHaveBeenCalledWith('LiveCount');
    });

    it('should set application name to empty string when no matching feature flag is true', () => {
      const featureFlagData: Partial<FeatureToggleData> = {
        LC_SomeOtherFlag: true,
      };

      featureFlagsApi.flagsByGroupLoaded$ = of(true);
      featureFlagsApi.featureFlagData$ = of(featureFlagData as FeatureToggleData);

      createComponent();

      expect(navigationFacade.setApplicationName).toHaveBeenCalledWith('');
    });

    it('should set application name to empty string when all feature flags are false', () => {
      const featureFlagData: Partial<FeatureToggleData> = {
        LC_SupportAssistant_AccubidAnywhere: false,
        LC_SupportAssistant_AccubidClassic: false,
        LC_SupportAssistant_AccubidContractMaster: false,
        LC_SupportAssistant_StandAlone: false,
      };

      featureFlagsApi.flagsByGroupLoaded$ = of(true);
      featureFlagsApi.featureFlagData$ = of(featureFlagData as FeatureToggleData);

      createComponent();

      expect(navigationFacade.setApplicationName).toHaveBeenCalledWith('');
    });

    it('should not set application name when feature flags are not loaded', () => {
      featureFlagsApi.flagsByGroupLoaded$ = of(false);
      featureFlagsApi.featureFlagData$ = of({} as FeatureToggleData);

      createComponent();

      expect(navigationFacade.setApplicationName).not.toHaveBeenCalled();
    });
    it('should not set application name when feature flag data is null', () => {
      featureFlagsApi.flagsByGroupLoaded$ = of(true);
      featureFlagsApi.featureFlagData$ = of(null);

      createComponent();

      expect(navigationFacade.setApplicationName).not.toHaveBeenCalled();
    });
  });

  describe('signalRHubDisconnectedMessage()', () => {
    beforeAll(() => {
      jest.useFakeTimers();
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    it('should return the correct message when disconnected', () => {
      livecountMessageFacade.disconnected.set(true);

      const component = createComponent();
      expect(component.signalRHubDisconnectedMessage()).toBe(null); // debounced, not showing the message yet

      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.signalRHubDisconnectedMessage()).toBe('connectionInterrupted.message');
    });

    it('should not show the message if reconnected quickly', async () => {
      livecountMessageFacade.disconnected.set(true);

      const component = createComponent();
      expect(component.signalRHubDisconnectedMessage()).toBe(null); // debounced, not showing the message yet

      await jest.advanceTimersByTimeAsync(SIGNALR_DISCONNECT_MESSAGE_DEBOUNCE_MS / 2);
      fixture.detectChanges();

      livecountMessageFacade.disconnected.set(false); // simulate quick reconnection
      fixture.detectChanges();

      expect(component.signalRHubDisconnectedMessage()).toBe(null); // message should not be shown

      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.signalRHubDisconnectedMessage()).toBe(null); // message should not be shown
    });

    it('should return null when not disconnected', () => {
      livecountMessageFacade.disconnected.set(false);

      const component = createComponent();
      expect(component.signalRHubDisconnectedMessage()).toBe(null); // disconnected is false, hiding message immediately

      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.signalRHubDisconnectedMessage()).toBe(null);
    });
  });
  describe('disconnects are timed', () => {
    it('should track disconnect durations via LogRocket', () => {
      const logRocketService = TestBed.inject(LogRocketService);
      const trackSpy = jest.spyOn(logRocketService, 'track');
      const dateNowSpy = jest.spyOn(Date, 'now').mockReturnValueOnce(1000).mockReturnValueOnce(3500);

      livecountMessageFacade.disconnected.set(true);

      createComponent();
      fixture.detectChanges();

      livecountMessageFacade.disconnected.set(false);
      fixture.detectChanges();

      expect(trackSpy).toHaveBeenCalledWith(
        'LiveCountMessageConnectionInterrupted',
        { durationSeconds: 2.5 } // 3500 - 1000 = 2500ms = 2.5s
      );
      expect(dateNowSpy).toHaveBeenCalledTimes(2);
    });

    it('should not track disconnect if timeStamp is null', () => {
      const logRocketService = TestBed.inject(LogRocketService);
      const trackSpy = jest.spyOn(logRocketService, 'track');
      const dateNowSpy = jest.spyOn(Date, 'now').mockClear().mockReturnValue(null);

      livecountMessageFacade.disconnected.set(true);

      createComponent();
      fixture.detectChanges();

      livecountMessageFacade.disconnected.set(false);
      fixture.detectChanges();

      expect(trackSpy).not.toHaveBeenCalled();
      expect(dateNowSpy).toHaveBeenCalledTimes(1);
    });
  });
});
