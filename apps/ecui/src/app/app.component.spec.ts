import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, provideZoneChangeDetection, Renderer2 } from '@angular/core';
import { Store, StoreModule } from '@ngrx/store';
import { of, BehaviorSubject, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { provideHttpClient } from '@angular/common/http';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NavigationEnd, Router, RouterModule, Routes } from '@angular/router';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { reducers, metaReducers } from './+state/app.reducer';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { SpinnerComponent, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MockService } from 'ng-mocks';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { ROUTE_PATHS } from './app.constants';
import { environment } from '../environments/environment';
import { CompanySetupFacade } from './+state/company-setup/company-setup.facade';
import {
  CommunicationStatusChangedPayload,
  ConnectionStatus,
  FormatParse,
  MultiWindowMessage,
  MultiWindowManager,
  TranslationUtils,
} from '@hcworkspace/ecui/utils-common';
import * as wijmoInput from '@mescius/wijmo.input';

let spinnerStateSubject: BehaviorSubject<boolean>;
let customerLoadedSubject: BehaviorSubject<boolean>;
let sessionTokenSubject: BehaviorSubject<SessionToken | null>;
let isLogRocketEnabledSubject: BehaviorSubject<boolean>;
let sessionAcquiredSubject: BehaviorSubject<boolean>;
let mepAuthenticateFacadeStub: {
  sessionToken$: BehaviorSubject<SessionToken | null>;
  isLogRocketEnabled$: BehaviorSubject<boolean>;
  readonly sessionAcquired$: BehaviorSubject<boolean>;
  logout: () => void;
};
let multiWindowManagerStub: {
  multiWindowMessage$: Subject<MultiWindowMessage>;
  multiWindowRelationStatusChanged$: Subject<CommunicationStatusChangedPayload>;
  scheduleRegisterAsChild: jest.Mock;
  sendMessageToChild: jest.Mock;
  sendMessageToParent: jest.Mock;
  isAnyChildRegistered: jest.Mock;
  promoteToParent: jest.Mock;
  registerAsListener: jest.Mock;
  unregister: jest.Mock;
};

const companySetupFacadeStub = <any>{
  get selectShowSpinner$() {
    return spinnerStateSubject.asObservable();
  },
};

const customerFacadeStub = {
  get loaded$() {
    return customerLoadedSubject.asObservable();
  },
  get error$() {
    return of();
  },
  get customer$() {
    return of({ accountName: 'Test Company' });
  },
};

const estimatesFacadeStub = <any>{
  updateEstimate(est: MEPEstimateDto) {},
  openingCanvasTab(open: boolean) {},
};

const aptrinsicServiceStub = {
  initializeGainsight() {},
};

@Component({
  selector: 'mep-layout',
  template: '',
  standalone: false,
})
class MockLayoutComponent {}

describe('AppComponent', () => {
  let routes: Routes;
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  const createStorageEvent = (key: string): StorageEvent => ({ key } as StorageEvent);
  const getRenderer = (subject: AppComponent): Renderer2 => (subject as unknown as { renderer: Renderer2 }).renderer;
  const getTranslocoState = (service: TranslocoService) => service as unknown as {
    getAvailableLangs: () => Array<string | { id: string; label?: string }>;
    translations: Map<string, object>;
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    let localStorageState: Record<string, string> = {};

    spinnerStateSubject = new BehaviorSubject<boolean>(false);
    customerLoadedSubject = new BehaviorSubject<boolean>(true);
    sessionTokenSubject = new BehaviorSubject<SessionToken | null>(null);
    isLogRocketEnabledSubject = new BehaviorSubject<boolean>(false);
    sessionAcquiredSubject = new BehaviorSubject<boolean>(true);

    multiWindowManagerStub = {
      multiWindowMessage$: new Subject<MultiWindowMessage>(),
      multiWindowRelationStatusChanged$: new Subject<CommunicationStatusChangedPayload>(),
      scheduleRegisterAsChild: jest.fn(),
      sendMessageToChild: jest.fn(),
      sendMessageToParent: jest.fn(),
      isAnyChildRegistered: jest.fn(),
      promoteToParent: jest.fn().mockReturnValue(true),
      registerAsListener: jest.fn().mockReturnValue(true),
      unregister: jest.fn(),
    };

    mepAuthenticateFacadeStub = {
      sessionToken$: sessionTokenSubject,
      isLogRocketEnabled$: isLogRocketEnabledSubject,
      get sessionAcquired$() {
        return sessionAcquiredSubject;
      },
      logout() {},
    };

    const mockLocalStorage = {
      getItem: (key: string): string | null => {
        return key in localStorageState ? localStorageState[key] : null;
      },
      setItem: (key: string, value: string) => {
        localStorageState[key] = `${value}`;
      },
      removeItem: (key: string) => delete localStorageState[key],
      clear: () => {
        localStorageState = {};
      }
    } as unknown as Storage; // Avoid mocking unused methods

    jest.spyOn(window, 'localStorage', 'get').mockReturnValue(mockLocalStorage);

    routes = [
      { path: 'libraries', component: AppComponent },
      { path: 'estimates', component: AppComponent },
      { path: 'projects', component: AppComponent },
      { path: 'drawings', component: AppComponent },
      { path: 'eula', component: AppComponent },
      { path: 'graphical-takeoff', component: AppComponent },
    ];

    await TestBed.configureTestingModule({
      imports: [
        SpinnerComponent,
        UiCommonModule,
        RouterModule.forRoot(routes),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot(reducers, { metaReducers }),
        StoreRouterConnectingModule.forRoot(),
        StoreDevtoolsModule.instrument({connectInZone: true}),
      ],
      declarations: [
        AppComponent,
        MockLayoutComponent,
      ],
      providers: [
        Store,
        provideHttpClient(),
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: MultiWindowManager, useValue: multiWindowManagerStub },
        { provide: CompanySetupFacade, useFactory: () => companySetupFacadeStub },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket(): void {},
            }),
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
    TestBed.inject(Store);
  });

  beforeEach(() => {
    multiWindowManagerStub.scheduleRegisterAsChild.mockClear();
    multiWindowManagerStub.sendMessageToChild.mockClear();
    multiWindowManagerStub.sendMessageToParent.mockClear();
    multiWindowManagerStub.isAnyChildRegistered.mockClear();
    multiWindowManagerStub.promoteToParent.mockClear();
    multiWindowManagerStub.registerAsListener.mockClear();
    multiWindowManagerStub.unregister.mockClear();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    // Reset the spinner state between tests
    spinnerStateSubject.next(false);
  });

  describe('component creation', () => {
    it('should create the app', () => { // COVERAGE_ONLY
      const subject = fixture.debugElement.componentInstance;
      expect(subject).toBeTruthy();
    });
  });

  describe('constructor', () => {
    it('should call scheduleRegisterAsChild when navigating to drawings with an estimateId', async () => {
      // Arrange
      const router = TestBed.inject(Router);
      multiWindowManagerStub.scheduleRegisterAsChild.mockClear();

      // Act
      await fixture.ngZone!.run(() => router.navigate(['drawings'], { queryParams: { estimateId: '123' } }));
      fixture.detectChanges();

      // Assert
      expect(multiWindowManagerStub.scheduleRegisterAsChild).toHaveBeenCalledWith('123');
    });

    it('should not call scheduleRegisterAsChild when navigating to drawings without estimateId', async () => {
      // Arrange
      const router = TestBed.inject(Router);
      multiWindowManagerStub.scheduleRegisterAsChild.mockClear();

      // Act
      await fixture.ngZone!.run(() => router.navigate(['drawings']));
      fixture.detectChanges();

      // Assert
      expect(multiWindowManagerStub.scheduleRegisterAsChild).not.toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should call initLogRocket', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;
      const logRocketService = TestBed.inject(LogRocketService);
      const initLogRocketSpy = jest.spyOn(logRocketService, 'initLogRocket').mockImplementation(() => {});
      app.ngOnInit();
      expect(initLogRocketSpy).toHaveBeenCalled();
    });


    it('should disable gainsight tracking when logging is disabled', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isLogRocketEnabled$ = isLogRocketEnabledSubject;
      isLogRocketEnabledSubject.next(false);

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = jest.spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();

      expect(aptrinsicSpyOn).not.toHaveBeenCalled();
    });

    it('should enable gainsight tracking when logging is enabled', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isLogRocketEnabled$ = isLogRocketEnabledSubject;
      mepAuthenticateFacade.sessionToken$ = sessionTokenSubject;
      isLogRocketEnabledSubject.next(true);
      sessionTokenSubject.next(<SessionToken>{
        name: 'Test-Name',
        email: 'Test-Email',
        accessToken: 'Test-Token',
        uuid: 'user-123',
      });

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = jest.spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      const subject = fixture.componentInstance;
      subject.alive = true;
      subject.ngOnInit();

      expect(aptrinsicSpyOn).toHaveBeenCalledWith(environment.aptrinsicKey);
      expect(localStorage.getItem('userName')).toBe('Test-Name');
      expect(localStorage.getItem('userEmail')).toBe('Test-Email');
      expect(localStorage.getItem('userId')).toBe('user-123');
    });

    it('should initialize gainsight only once when session token emits multiple valid values', () => {
      // Arrange
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isLogRocketEnabled$ = isLogRocketEnabledSubject;
      mepAuthenticateFacade.sessionToken$ = sessionTokenSubject;

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = jest.spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      const subject = fixture.componentInstance;

      // Act
      subject.ngOnInit();
      isLogRocketEnabledSubject.next(true);
      sessionTokenSubject.next(<SessionToken>{
        name: 'Test-Name',
        email: 'Test-Email',
        accessToken: 'Test-Token',
        uuid: 'user-123',
      });
      sessionTokenSubject.next(<SessionToken>{
        name: 'Test-Name-2',
        email: 'Test-Email-2',
        accessToken: 'Test-Token-2',
        uuid: 'user-456',
      });

      // Assert
      expect(aptrinsicSpyOn).toHaveBeenCalledTimes(1);
      expect(aptrinsicSpyOn).toHaveBeenCalledWith(environment.aptrinsicKey);
    });

    it('should dispatch storage sync actions for non-multi-window storage events', () => {
      const subject = TestBed.createComponent(AppComponent).componentInstance;
      const dispatchSpy = jest.spyOn(TestBed.inject(Store), 'dispatch');
      const rendererListenSpy = jest.spyOn(getRenderer(subject), 'listen').mockImplementation((_, __, callback) => {
        callback(createStorageEvent('selectedEstimate'));
        return () => {};
      });

      subject.ngOnInit();

      expect(rendererListenSpy).toHaveBeenCalledWith('window', 'storage', expect.any(Function));
      expect(dispatchSpy).toHaveBeenCalledWith(expect.objectContaining({ type: '@ngrx/store/storage', payload: 'selectedEstimate' }));
    });

    it('should ignore multi-window storage events when syncing ngrx store', () => {
      const subject = TestBed.createComponent(AppComponent).componentInstance;
      const dispatchSpy = jest.spyOn(TestBed.inject(Store), 'dispatch');
      jest.spyOn(getRenderer(subject), 'listen').mockImplementation((_, __, callback) => {
        callback(createStorageEvent('ngxmw_window_state'));
        return () => {};
      });

      subject.ngOnInit();

      expect(dispatchSpy).not.toHaveBeenCalledWith(expect.objectContaining({ type: '[Storage] Event' }));
    });

    it('should update the document language when langChanges emits after translations load', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const langChangesSubject = new Subject<string>();
      const subject = TestBed.createComponent(AppComponent).componentInstance;
      const languageChangedSpy = jest.spyOn(subject, 'languageChanged').mockImplementation(() => {});

      Object.defineProperty(translocoService, 'langChanges$', {
        configurable: true,
        value: langChangesSubject.asObservable(),
      });

      subject.isTranslationLoaded = true;
      subject.ngOnInit();
      langChangesSubject.next('fr');

      expect(localStorage.getItem('languageId')).toBe('fr');
      expect(languageChangedSpy).toHaveBeenCalled();
    });

    it('should react to translation load success events', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const eventsSubject = new Subject<TranslocoEvents>();
      const subject = TestBed.createComponent(AppComponent).componentInstance;
      const languageChangedSpy = jest.spyOn(subject, 'languageChanged').mockImplementation(() => {});
      const dumpDifferencesSpy = jest.spyOn(subject, 'dumpTranslocoDifferences').mockImplementation(() => {});
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
      jest.spyOn(translocoService, 'translate').mockReturnValue('Translated alert');

      Object.defineProperty(translocoService, 'events$', {
        configurable: true,
        value: eventsSubject.asObservable(),
      });

      subject.disableApplication = true;
      subject.ngOnInit();

      const event = {
        type: 'translationLoadSuccess',
        payload: { scope: null, langName: 'fr' },
      } as TranslocoEvents;

      eventsSubject.next(event);

      expect(subject.isTranslationLoaded).toBe(true);
      expect(alertSpy).toHaveBeenCalledWith('Translated alert');
      expect(languageChangedSpy).toHaveBeenCalled();
      expect(dumpDifferencesSpy).toHaveBeenCalledWith(event);
    });
  });

  describe('multiWindow communication', () => {
    it('should handle multiWindowRelationStatusChanged when connection status changes', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const openingCanvasTabSpy = jest.spyOn(estimatesFacade, 'openingCanvasTab');

      // Simulate a connection established message
      multiWindowManagerStub.multiWindowRelationStatusChanged$.next({
        estimateId: '123',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false
      });
      fixture.detectChanges();

      // The drawings menu should be selected and openingCanvasTab should be called
      expect(openingCanvasTabSpy).toHaveBeenCalledWith(false);

      // Simulate a connection lost message
      multiWindowManagerStub.multiWindowRelationStatusChanged$.next({
        estimateId: '123',
        connectionStatus: ConnectionStatus.Disconnected,
        selfWasParent: true,
        selfWasChild: false
      });
      fixture.detectChanges();

      // The drawings menu should be deselected and openingCanvasTab should be called again
      expect(openingCanvasTabSpy).toHaveBeenCalledWith(false);

      // Simulate a connection pending message
      multiWindowManagerStub.multiWindowRelationStatusChanged$.next({
        estimateId: '123',
        connectionStatus: ConnectionStatus.Pending,
        selfWasParent: true,
        selfWasChild: false
      });
      fixture.detectChanges();

      expect(openingCanvasTabSpy).toHaveBeenCalledWith(false);
    });

    it('should disable the application, if the parent window is disconnected', () => {
      // Simulate a disconnection where this window was a child
      multiWindowManagerStub.multiWindowRelationStatusChanged$.next({
        estimateId: '123',
        connectionStatus: ConnectionStatus.Disconnected,
        selfWasChild: true
      });

      // Verify the application is disabled
      expect(component.disableApplication).toBeTruthy();
    });

    it('should show an alert when the parent window disconnects after translations load', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue('Translated alert');
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});

      component.isTranslationLoaded = true;

      multiWindowManagerStub.multiWindowRelationStatusChanged$.next({
        estimateId: '123',
        connectionStatus: ConnectionStatus.Disconnected,
        selfWasChild: true,
      });

      expect(translateSpy).toHaveBeenCalledWith('app.alertMessage');
      expect(alertSpy).toHaveBeenCalledWith('Translated alert');
    });

    it('should update estimates store and title bar item when estimate info name changes', () => {
      const mockEstimate = <MEPEstimateDto>{ id: '1234', name: 'Est 1' };
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const updateEstimateSpy = jest.spyOn(estimatesFacade, 'updateEstimate');

      // Simulate a message received through the multiWindowManager
      const message = {
        messageId: '1',
        sendTime: 1,
        senderId: '',
        event: 'renameEstimate',
        recipientId: '12',
        type: 0,
        data: { estimate: mockEstimate },
      };

      // Trigger the message
      multiWindowManagerStub.multiWindowMessage$.next(message);
      fixture.detectChanges();

      // Verify the effects of the message
      expect(updateEstimateSpy).toHaveBeenCalledWith(mockEstimate);
    });
  });

  describe('importInProgress$', () => {
    it('should initialize with the value from companySetupFacade.selectShowSpinner$', () => {
      spinnerStateSubject.next(true);

      // Act
      fixture = TestBed.createComponent(AppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      let actualValue: boolean | undefined;
      component.importInProgress$.pipe(take(1)).subscribe(value => {
        actualValue = value;
      });
      expect(actualValue).toBe(true);
    });

    it('should reflect changes from companySetupFacade.selectShowSpinner$', () => {
      spinnerStateSubject.next(false);

      // Act
      fixture = TestBed.createComponent(AppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert - Initial value
      let initialValue: boolean | undefined;
      component.importInProgress$.pipe(take(1)).subscribe(value => {
        initialValue = value;
      });
      expect(initialValue).toBe(false);

      // Act - Change the value
      spinnerStateSubject.next(true);

      // Assert - Updated value
      let updatedValue: boolean | undefined;
      component.importInProgress$.pipe(take(1)).subscribe(value => {
        updatedValue = value;
      });
      expect(updatedValue).toBe(true);
    });

    it('should set startupLoading$ to false when startup dependencies are ready', () => {
      // Arrange
      spinnerStateSubject.next(false);
      customerLoadedSubject.next(true);
      sessionAcquiredSubject.next(true);

      // Act
      const localFixture = TestBed.createComponent(AppComponent);
      const subject = localFixture.componentInstance;
      localFixture.detectChanges();

      // Assert
      let actualValue: boolean | undefined;
      subject.startupLoading$.pipe(take(1)).subscribe((value) => {
        actualValue = value;
      });
      expect(actualValue).toBe(false);
    });

    it('should set startupLoading$ to true when customer data is not loaded', () => {
      // Arrange
      spinnerStateSubject.next(false);
      customerLoadedSubject.next(false);
      sessionAcquiredSubject.next(true);

      // Act
      const localFixture = TestBed.createComponent(AppComponent);
      const subject = localFixture.componentInstance;
      localFixture.detectChanges();

      // Assert
      let actualValue: boolean | undefined;
      subject.startupLoading$.pipe(take(1)).subscribe((value) => {
        actualValue = value;
      });
      expect(actualValue).toBe(true);
    });
  });

  describe('isCustomersPage', () => {
    it('should be initialized as false', () => {
      // Act
      fixture = TestBed.createComponent(AppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      expect(component.isCustomersPage).toBe(false);
    });

    it('should be set to true when navigating to customers route', () => {
      // Arrange
      const router = TestBed.inject(Router);
      const navigationEndEvent = new NavigationEnd(1, `/${ROUTE_PATHS.CUSTOMERS}`, `/${ROUTE_PATHS.CUSTOMERS}`);

      // Act
      const eventsPipe = jest.spyOn(router.events, 'pipe').mockReturnValue(of(navigationEndEvent));

      fixture = TestBed.createComponent(AppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      expect(eventsPipe).toHaveBeenCalled();
      expect(component.isCustomersPage).toBe(true);
    });

    it('should remain false when navigating to other pages', () => {
      // Arrange
      const router = TestBed.inject(Router);
      const navigationEndEvent = new NavigationEnd(1, '/estimates', '/estimates');

      // Act
      const eventsPipe = jest.spyOn(router.events, 'pipe').mockReturnValue(of(navigationEndEvent));

      fixture = TestBed.createComponent(AppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      expect(eventsPipe).toHaveBeenCalled();
      expect(component.isCustomersPage).toBe(false);
    });
  });

  describe('helper methods', () => {
    it('should update Wijmo input date template during setup', () => {
      expect(wijmoInput.InputDate.controlTemplate).toContain('wj-glyph-calendar');
    });

    it('should update translation formatting and document title when language changes', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translationLoadedSpy = jest.spyOn(FormatParse, 'translationLoaded').mockImplementation(() => {});
      jest.spyOn(translocoService, 'translate').mockReturnValue('ECUI');

      component.languageChanged();

      expect(translationLoadedSpy).toHaveBeenCalledWith(translocoService);
      expect(document.title).toBe('ECUI');
    });

    it('should compare translation maps when the loaded language differs from the base language', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoState = getTranslocoState(translocoService);
      const compareLanguagesSpy = jest.spyOn(TranslationUtils, 'compareLanguages').mockImplementation(() => {});
      jest.spyOn(translocoState, 'getAvailableLangs').mockReturnValue(['en', 'fr']);
      translocoState.translations = new Map<string, object>([
        ['en', { appName: 'App' }],
        ['fr', { appName: 'Application' }],
      ]);

      component.dumpTranslocoDifferences({
        type: 'translationLoadSuccess',
        payload: { scope: null, langName: 'fr' },
      } as TranslocoEvents);

      expect(compareLanguagesSpy).toHaveBeenCalledWith(
        { key: 'en', value: { appName: 'App' } },
        { key: 'fr', value: { appName: 'Application' } }
      );
    });

    it('should support base language descriptors with object ids in transloco differences', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoState = getTranslocoState(translocoService);
      const compareLanguagesSpy = jest.spyOn(TranslationUtils, 'compareLanguages').mockImplementation(() => {});
      jest.spyOn(translocoState, 'getAvailableLangs').mockReturnValue([{ id: 'en', label: 'English' }]);
      translocoState.translations = new Map<string, object>([
        ['en', { appName: 'App' }],
        ['fr', { appName: 'Application' }],
      ]);

      component.dumpTranslocoDifferences({
        type: 'translationLoadSuccess',
        payload: { scope: null, langName: 'fr' },
      } as TranslocoEvents);

      expect(compareLanguagesSpy).toHaveBeenCalledWith(
        { key: 'en', value: { appName: 'App' } },
        { key: 'fr', value: { appName: 'Application' } }
      );
    });

    it('should swallow translation comparison errors for qa-only diffs', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoState = getTranslocoState(translocoService);
      jest.spyOn(translocoState, 'getAvailableLangs').mockReturnValue(['en']);
      translocoState.translations = new Map<string, object>([
        ['en', { appName: 'App' }],
        ['fr', { appName: 'Application' }],
      ]);
      jest.spyOn(TranslationUtils, 'compareLanguages').mockImplementation(() => {
        throw new Error('qa diff failure');
      });

      expect(() => {
        component.dumpTranslocoDifferences({
          type: 'translationLoadSuccess',
          payload: { scope: null, langName: 'fr' },
        } as TranslocoEvents);
      }).not.toThrow();
    });

    it('should skip translation diff comparisons when no root payload is available', () => {
      const compareLanguagesSpy = jest.spyOn(TranslationUtils, 'compareLanguages').mockImplementation(() => {});

      component.dumpTranslocoDifferences({
        type: 'translationLoadSuccess',
        payload: undefined,
      } as unknown as TranslocoEvents);

      expect(compareLanguagesSpy).not.toHaveBeenCalled();
    });

    it('should complete teardown subscriptions on destroy', () => {
      const unsubscribeNextSpy = jest.spyOn((component as never)['unsubscribe'], 'next');
      const unsubscribeCompleteSpy = jest.spyOn((component as never)['unsubscribe'], 'complete');

      component.ngOnDestroy();

      expect(component.alive).toBe(false);
      expect(unsubscribeNextSpy).toHaveBeenCalled();
      expect(unsubscribeCompleteSpy).toHaveBeenCalled();
    });
  });
});
