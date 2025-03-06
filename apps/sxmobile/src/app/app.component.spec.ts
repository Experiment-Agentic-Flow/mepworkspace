import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { LayoutComponent } from '@hcworkspace/shared/application/navigation/feature';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { NavigationStateService } from './module-services/navigation-state.service';
import { DxSelectBoxModule, DxTemplateModule } from 'devextreme-angular';
import DevExpress from 'devextreme';
import { NavigationEnd, Router } from '@angular/router';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Directive, ElementRef, Input, Renderer2 } from '@angular/core';
import { SidebarComponent } from './sidebar/sidebar.component';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';
import { environment } from '../environments/environment';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { CustomToastComponent, CustomToastControlService } from '@hcworkspace/sxmobile/shared/feature';
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;

@Directive({
  selector: '[mepSpinner]',
  standalone: false,
})
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let projectsFacade: SxmobileProjectsFacade;
  let quickListFacade: SxmobileQuickListFacade;
  let requisitionsFacade: SxmobileRequisitionsFacade;
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let mockAptrinsicService: Partial<AptrinsicService>;
  let mockSwUpdate: Partial<SwUpdate>;
  let toastServiceMock: jest.Mocked<CustomToastControlService>;

  const windowMatchMediaMock = jest.fn().mockImplementation((query) => {
    return {
      matches: query === '(orientation: landscape)',
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    };
  });

  const mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];

  const navigationFacadeStub = {
    menuType$: EMPTY,
    isMenuTypeLoaded$: EMPTY,
    clickedIcon$: EMPTY,
  };
  const navigationStateServiceStub = {
    tabletView: false,
    projectsDropdownVisible: false,
    projectsDropdownHiddenUrls: [],
    projectId$: new BehaviorSubject<string>('projectId'),
    clickedIcon$: new BehaviorSubject<string>(''),
  };

  const mockSearchText = 'test search';

  beforeEach(async () => {
    const mockElement = document.createElement('div');
    mockElement.innerHTML = '<div id="quick-list"></div>';

    mockMepAuthenticateFacade = {
      sessionToken$: new Subject<SessionToken>(),
      authenticatedLogin: jest.fn(),
    };
    mockAptrinsicService = {
      initializeGainsight: jest.fn(),
    };

    projectsFacade = MockService(SxmobileProjectsFacade, {
      allUserProjects$: of(),
      allUserProjectsItems$: of(),
      searchText$: of(mockSearchText),
      selectedProject$: of(),
    });

    quickListFacade = MockService(SxmobileQuickListFacade, {
      setActiveQuickList: jest.fn(),
      getQuickLists$: of(),
    });

    requisitionsFacade = MockService(SxmobileRequisitionsFacade, {
      setActiveTabId: jest.fn(),
    });

    mockSwUpdate = {
      isEnabled: true,
      versionUpdates: of({ type: 'VERSION_READY' } as VersionEvent),
      activateUpdate: jest.fn(() => Promise.resolve(true)),
      checkForUpdate: jest.fn(() => Promise.resolve(true)),
    };

    toastServiceMock = {
      registerToast: jest.fn(),
    } as unknown as jest.Mocked<CustomToastControlService>;

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        DxSelectBoxModule,
        DxTemplateModule,
        RouterTestingModule.withRoutes([]),
      ],
      declarations: [
        AppComponent,
        MockComponent(LayoutComponent),
        MockComponent(SidebarComponent),
        MepSpinnerDirectiveStub,
        MockComponent(CustomToastComponent),
      ],
      providers: [
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isLogRocketEnabled$: EMPTY,
              sessionToken$: EMPTY,
              logout: () => true,
            }),
        },
        {
          provide: LogRocketService,
          useFactory: () =>
            MockService(LogRocketService, {
              initLogRocket: () => {},
            }),
        },
        {
          provide: AptrinsicService,
          useFactory: () =>
            MockService(AptrinsicService, {
              initializeGainsight: () => {},
            }),
        },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        {
          provide: NavigationStateService,
          useFactory: () => MockService<NavigationStateService>(NavigationStateService, navigationStateServiceStub),
        },
        { provide: SxmobileProjectsFacade, useValue: projectsFacade },
        { provide: SxmobileRequisitionsFacade, useValue: requisitionsFacade },
        { provide: SxmobileQuickListFacade, useValue: quickListFacade },
        {
          provide: Renderer2,
          useValue: {
            createElement: jest.fn(),
            addClass: jest.fn(),
            appendChild: jest.fn(),
            setProperty: jest.fn(),
            setStyle: jest.fn(),
          },
        },
        { provide: ElementRef, useValue: { nativeElement: mockElement } },
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
        { provide: AptrinsicService, useValue: mockAptrinsicService },
        { provide: SwUpdate, useValue: mockSwUpdate },
        { provide: CustomToastControlService, useValue: toastServiceMock },
      ],
    }).compileComponents();

    jest.spyOn(window, 'alert').mockImplementation(() => true);

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;

    component.toastComponent = {} as CustomToastComponent;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize Gainsight with aptrinsic key on ngOnInit', () => {
    const testToken: SessionToken = { expires: new Date(Date.now() + 3600000).toISOString() } as any;
    mockMepAuthenticateFacade.sessionToken$ = of(testToken);

    component.ngOnInit();

    expect(mockAptrinsicService.initializeGainsight).toHaveBeenCalledWith(environment.aptrinsicKey);
  });

  describe('ngOnInit', () => {
    it('should call handleVersionUpdates and schedulePeriodicUpdateChecks when swUpdate.isEnabled is true', () => {
      const handleVersionUpdatesSpy = jest.spyOn(fixture.componentInstance, 'handleVersionUpdates');
      const schedulePeriodicUpdateChecksSpy = jest.spyOn(fixture.componentInstance, 'schedulePeriodicUpdateChecks');

      fixture.componentInstance.ngOnInit();

      expect(handleVersionUpdatesSpy).toHaveBeenCalled();
      expect(schedulePeriodicUpdateChecksSpy).toHaveBeenCalled();
    });
  });

  describe('handleVersionUpdates', () => {
    it('should show an alert and reload the page when a new version is ready', async () => {
      jest.spyOn(window, 'alert').mockImplementation(() => {});
      Object.defineProperty(window, 'location', {
        value: { reload: jest.fn() },
        writable: true,
      });

      await fixture.componentInstance.handleVersionUpdates();

      expect(window.alert).toHaveBeenCalledWith('A new version is available. The page will now reload.');
      expect(window.location.reload).toHaveBeenCalled();
    });
  });

  describe('schedulePeriodicUpdateChecks', () => {
    it('should call swUpdate.checkForUpdate periodically', (done) => {
      const checkForUpdateSpy = jest.spyOn(mockSwUpdate, 'checkForUpdate');

      fixture.componentInstance.schedulePeriodicUpdateChecks();

      setTimeout(() => {
        expect(checkForUpdateSpy).toHaveBeenCalled();
        done();
      }, 100);
    });
  });

  it('should set allUserProjectsItems$', () => {
    const projectsFacade = TestBed.inject(SxmobileProjectsFacade);
    projectsFacade.allUserProjectsItems$ = of(mockProjects as ProcurementProject[]);
    component.ngOnInit();
    expect(component.allUserProjectsItems).toEqual(mockProjects);
  });

  it('should set id on dx-overlay-wrapper when content is ready', () => {
    const mockAttr = jest.fn();
    const mockEvent = {
      component: {
        _popup: {
          $wrapper: () => ({
            attr: mockAttr,
          }),
        },
      },
    };

    component.onContentReady(mockEvent);

    expect(mockAttr).toHaveBeenCalledWith('id', 'headerDropdownOverlay');
  });

  it('should not throw error if event or popup is null or undefined', () => {
    expect(() => component.onContentReady(null)).not.toThrow();

    const mockEventWithNoPopup = { component: {} };
    expect(() => component.onContentReady(mockEventWithNoPopup)).not.toThrow();
  });

  describe('handleSearchIconVisibility', () => {
    let component: AppComponent;
    let mockRouter: any;
    let mockActivatedRoute: any;

    beforeEach(() => {
      mockRouter = {
        events: new Subject(),
        url: '',
      };

      mockActivatedRoute = {
        firstChild: {
          firstChild: null,
          data: of({ searchIconVisible: true }),
        },
      };

      component = new AppComponent(
        mockRouter,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        mockActivatedRoute,
        {} as any,
        {} as any,
        {} as any,
        {} as any
      );
    });

    it('should handle null route data gracefully', () => {
      mockActivatedRoute.firstChild = {
        firstChild: null,
        data: of(null),
      };

      component['handleSearchIconVisibility']();
      mockRouter.events.next(new NavigationEnd(1, '/invalid-route', '/invalid-route'));

      expect(component['navigationStateService']['searchIconVisible']).toBeUndefined();
    });
  });

  describe('mobileView', () => {
    it('should set mobileView to true when window width is less than DeviceWidth.cardViewMobileMaxWidth', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 500 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 400 });
      window.matchMedia = windowMatchMediaMock;
      window.dispatchEvent(new Event('resize'));

      component.onResize();

      expect(component['mobileView']).toBe(true);
    });

    it('should set mobileView to false when window width is greater than or equal to DeviceWidth.cardViewMobileMaxWidth', () => {
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 750 });
      window.matchMedia = windowMatchMediaMock;
      window.dispatchEvent(new Event('resize'));

      component.onResize();

      expect(component['mobileView']).toBe(false);
    });
  });

  it('should register toastComponent in ngAfterViewInit', () => {
    component.ngAfterViewInit();

    expect(toastServiceMock.registerToast).toHaveBeenCalledWith(component.toastComponent);
  });
});
