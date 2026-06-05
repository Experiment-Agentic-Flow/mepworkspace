import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { provideZoneChangeDetection } from '@angular/core';
import { Store, StoreModule } from '@ngrx/store';
import { of, BehaviorSubject, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { provideHttpClient } from '@angular/common/http';
import { TranslocoTestingModule } from '@jsverse/transloco';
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
import { CommunicationStatusChangedPayload, ConnectionStatus, MultiWindowMessage, MultiWindowManager } from '@hcworkspace/ecui/utils-common';

const spinnerStateSubject = new BehaviorSubject<boolean>(false);

const companySetupFacadeStub = <any>{
  get selectShowSpinner$() {
    return spinnerStateSubject.asObservable();
  },
};

const customerFacadeStub = {
  get loaded$() {
    return of();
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

const multiWindowManagerStub = {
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

@Component({
  selector: 'mep-active-user', template: '',
  standalone: false
})
class MepActiveUserStubComponent {}

@Component({
  selector: 'mep-parentnav', template: '',
  standalone: false
})
class MepParentNavStubComponent {
  @Input() menuData;
}

describe('AppComponent', () => {
  let routes: Routes;
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(async () => {
    let store = {};

    const mockLocalStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      },
      removeItem: (key: string) => delete store[key],
      clear: () => {
        store = {};
      }
    } as unknown as Storage; // Avoid mocking unused methods

    jest.spyOn(window, 'localStorage', 'get').mockReturnValue(mockLocalStorage);

    const mepAuthenticateFacadeStub = {
      sessionToken$: of({}),
      isLogRocketEnabled$: of(false),
      get sessionAcquired$() {
        return of(true);
      },
      logout() {},
    };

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
    store = TestBed.inject(Store);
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
      multiWindowManagerStub.scheduleRegisterAsChild.calls.reset();

      // Act
      await fixture.ngZone!.run(() => router.navigate(['drawings'], { queryParams: { estimateId: '123' } }));
      fixture.detectChanges();

      // Assert
      expect(multiWindowManagerStub.scheduleRegisterAsChild).toHaveBeenCalledWith('123');
    });

    it('should not call scheduleRegisterAsChild when navigating to drawings without estimateId', async () => {
      // Arrange
      const router = TestBed.inject(Router);
      multiWindowManagerStub.scheduleRegisterAsChild.calls.reset();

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
      mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = jest.spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();

      expect(aptrinsicSpyOn).not.toHaveBeenCalled();
    });

    it('should enable gainsight tracking when logging is enabled', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isLogRocketEnabled$ = of(true);
      mepAuthenticateFacade.sessionToken$ = of(<SessionToken>{
        name: 'Test-Name',
        email: 'Test-Email',
        accessToken: 'Test-Token',
      });

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = jest.spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      const subject = fixture.componentInstance;
      subject.alive = true;
      subject.ngOnInit();

      expect(aptrinsicSpyOn).toHaveBeenCalledWith(environment.aptrinsicKey);
    });
  });

  describe('multiWindow communication', () => {
    it('should handle multiWindowRelationStatusChanged when connection status changes', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const openingCanvasTabSpy = spyOn(estimatesFacade, 'openingCanvasTab');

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
});
