import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { ConnectionInterruptedComponent } from '@hcworkspace/shared/application/network/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { environment } from '../environments/environment';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { AppComponent, SIGNALR_DISCONNECT_MESSAGE_DEBOUNCE_MS } from './app.component';
import { menuType } from './menu/menu-type';
import { LivecountConnectLicenseService } from './module-services/livecount-connect-license.service';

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
  let notificationsFacade: NotificationsFacade;

  beforeEach(() => {
    applicationSettingsFacade = MockService(ApplicationSettingsFacade, {
      applicationSettings$: of({} as CompanySettings),
    });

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

    notificationsFacade = MockService(NotificationsFacade, {
      disconnected: signal(false),
    });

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
        { provide: NotificationsFacade, useValue: notificationsFacade },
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

  it('should set state of sidebar', () => {
    navigationFacade.isSidebarExpandedOverride$ = of(true);
    createComponent();
    expect(navigationFacade.setIsSidebarExpanded).toHaveBeenCalledWith(true);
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

  it('should connected to signalR if application is not standalone', () => {
    const store = TestBed.inject(Store);
    jest.spyOn(store, 'dispatch');

    const now = new Date();
    now.setHours(now.getHours() + 4);

    const sessionToken: SessionToken = {
      accessToken: 'accessToken',
      idToken: null,
      expires: now.toISOString(),
      jwt: 'jwt',
      name: 'name',
      email: 'email',
      roles: ['role'],
      uuid: 'uuid',
    };
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(sessionToken);

    createComponent();

    expect(store.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        hubName: 'NotificationHub',
        url: 'https://dev-portal.mepdevelopment.com/notifications',
        type: '@ngrx/signalr/createHub',
      })
    );
  });

  it('should not connect to signalR if application is standalone', () => {
    const store = TestBed.inject(Store);
    jest.spyOn(store, 'dispatch');

    const now = new Date();
    now.setHours(now.getHours() + 4);

    const sessionToken: SessionToken = {
      accessToken: 'accessToken',
      idToken: 'idToken',
      expires: now.toISOString(),
      jwt: 'jwt',
      name: 'name',
      email: 'email',
      roles: ['role'],
      uuid: 'uuid',
    };
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.sessionToken$ = of(sessionToken);

    createComponent();

    expect(store.dispatch).not.toHaveBeenCalledWith(
      expect.objectContaining({
        hubName: 'NotificationHub',
        url: 'https://dev-portal.mepdevelopment.com/notifications',
        type: '@ngrx/signalr/createHub',
      })
    );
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
  });

  describe('signalRHubDisconnectedMessage()', () => {
    beforeAll(() => {
      jest.useFakeTimers();
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    it('should return the correct message when disconnected', () => {
      notificationsFacade.disconnected.set(true);

      const component = createComponent();
      expect(component.signalRHubDisconnectedMessage()).toBe(null); // debounced, not showing the message yet

      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.signalRHubDisconnectedMessage()).toBe('connectionInterrupted.message');
    });

    it('should not show the message if reconnected quickly', async () => {
      notificationsFacade.disconnected.set(true);

      const component = createComponent();
      expect(component.signalRHubDisconnectedMessage()).toBe(null); // debounced, not showing the message yet

      await jest.advanceTimersByTimeAsync(SIGNALR_DISCONNECT_MESSAGE_DEBOUNCE_MS / 2);
      fixture.detectChanges();

      notificationsFacade.disconnected.set(false); // simulate quick reconnection
      fixture.detectChanges();

      expect(component.signalRHubDisconnectedMessage()).toBe(null); // message should not be shown

      jest.runAllTimers();
      fixture.detectChanges();

      expect(component.signalRHubDisconnectedMessage()).toBe(null); // message should not be shown
    });

    it('should return null when not disconnected', () => {
      notificationsFacade.disconnected.set(false);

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

      notificationsFacade.disconnected.set(true);

      createComponent();
      fixture.detectChanges();

      notificationsFacade.disconnected.set(false);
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

      notificationsFacade.disconnected.set(true);

      createComponent();
      fixture.detectChanges();

      notificationsFacade.disconnected.set(false);
      fixture.detectChanges();

      expect(trackSpy).not.toHaveBeenCalled();
      expect(dateNowSpy).toHaveBeenCalledTimes(1);
    });
  });
});
