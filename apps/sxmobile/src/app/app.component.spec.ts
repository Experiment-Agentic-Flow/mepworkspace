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
import { Location } from '@angular/common';
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;

@Directive({ selector: '[mepSpinner]' })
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
  let renderer2: Renderer2;
  let elementRef: ElementRef;
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let mockAptrinsicService: Partial<AptrinsicService>;
  let mockSwUpdate: Partial<SwUpdate>;
  let mockLocation: Partial<Location>;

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

  const mockQuickList = {
    ['1']: { items: [{ id: 'p1', name: 'Product 1', comment: 'Project 1 comment', date: '2024-09-08' }] },
  };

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

    mockLocation = {
      go: jest.fn(), // Mock the `go` method
      path: jest.fn(() => '/test-path'), // Mock the `path` method
    };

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
        { provide: Location, useValue: mockLocation },
      ],
    }).compileComponents();

    jest.spyOn(window, 'confirm').mockImplementation(() => true);

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    renderer2 = TestBed.inject(Renderer2);
    elementRef = TestBed.inject(ElementRef);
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

  it('should return truncated searchPlaceholderTxt when in mobile view', () => {
    const searchPlaceholderTxt = 'This is a long search placeholder text for testing purposes';
    component['mobileView'] = true;
    component['searchPlaceholderTxt'] = searchPlaceholderTxt;

    expect(component.searchPlaceholder).toEqual('This is a long searc...');
  });

  it('should return full searchPlaceholderTxt when not in mobile view', () => {
    const searchPlaceholderTxt = 'This is a long search placeholder text for testing purposes';
    component['mobileView'] = false;
    component['searchPlaceholderTxt'] = searchPlaceholderTxt;

    expect(component.searchPlaceholder).toEqual(searchPlaceholderTxt);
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
    it('should call swUpdate.activateUpdate and location.go when a new version is ready and user confirms', async () => {
      jest.spyOn(window, 'confirm').mockImplementation(() => true); // Simulate user confirmation
      const activateUpdateSpy = jest.spyOn(mockSwUpdate, 'activateUpdate');
      const locationGoSpy = jest.spyOn(mockLocation, 'go');

      await fixture.componentInstance.handleVersionUpdates();

      expect(window.confirm).toHaveBeenCalledWith('A new version is available. Do you want to update?');
      expect(activateUpdateSpy).toHaveBeenCalled();
      expect(locationGoSpy).toHaveBeenCalledWith('/test-path');
    });

    it('should not call swUpdate.activateUpdate if user does not confirm', async () => {
      jest.spyOn(window, 'confirm').mockImplementation(() => false); // Simulate user rejection
      const activateUpdateSpy = jest.spyOn(mockSwUpdate, 'activateUpdate');
      const locationGoSpy = jest.spyOn(mockLocation, 'go');

      await fixture.componentInstance.handleVersionUpdates();

      expect(window.confirm).toHaveBeenCalledWith('A new version is available. Do you want to update?');
      expect(activateUpdateSpy).not.toHaveBeenCalled();
      expect(locationGoSpy).not.toHaveBeenCalled();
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

  describe('Project dropdown change', () => {
    it('it should change Project', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate').mockImplementation(() => of(true).toPromise());

      component.changeProject({ value: '4' } as ValueChangedEvent);

      expect(routerSpy).toHaveBeenCalledWith(['/projects/4']);
    });

    it('should change project and navigate to project quick-list if on quick-list route', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate').mockResolvedValue(true);
      component.selectedProjectId = '3';
      jest.spyOn(router, 'url', 'get').mockReturnValue('/quick-list/3');

      component.changeProject({ value: '4' } as ValueChangedEvent);

      expect(router.navigate).toHaveBeenCalledWith(['/quick-list/4']);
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

  it('should navigate to quick-list when quick-list icon is clicked and not already on quick-list route', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    const navigationStateService = TestBed.inject(NavigationStateService);

    jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/projectId');

    component.selectedProjectId = 'projectId';
    component.quickListIconClick();

    fixture.detectChanges();

    expect(navigateSpy).toHaveBeenCalledWith(['/quick-list/projectId']);
  });

  describe('Project quick list item count', () => {
    it('should successfully set item count value', () => {
      projectsFacade.selectedProject$ = of({ id: '1' } as ProcurementProject);
      quickListFacade.getQuickLists$ = of(mockQuickList);
      component.ngOnInit();
      expect(component.itemCount).toBe(1);
    });

    it('should get item count value as 0', () => {
      projectsFacade.selectedProject$ = of({ id: '1' } as ProcurementProject);
      quickListFacade.getQuickLists$ = of({
        ['1']: [],
      });
      component.ngOnInit();
      expect(component.itemCount).toBe(0);
    });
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

  describe('subscribeOnSearch', () => {
    let component: AppComponent;
    let mockProjectsFacade: any;

    beforeEach(() => {
      mockProjectsFacade = {
        refreshProducts: jest.fn(),
        setSearchText: jest.fn(),
        isProductsSearchTriggered$: {
          next: jest.fn(),
        },
      };

      component = new AppComponent(
        {} as any,
        {} as any,
        {} as any,
        mockProjectsFacade,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any
      );

      (component as any).searchSubject$ = new Subject<string>();
      (component as any).subscribeOnSearch();
    });

    it('should set searchText when searchSubject$ emits', () => {
      const searchValue = 'Test Search';
      jest.useFakeTimers();
      component['subscribeOnSearch']();
      (component as any).searchSubject$.next(searchValue);
      jest.advanceTimersByTime(1000);

      expect(component['searchText']).toEqual(searchValue);
      expect(mockProjectsFacade.setSearchText).toHaveBeenCalledWith(searchValue);
      expect(mockProjectsFacade.isProductsSearchTriggered$.next).toHaveBeenCalledWith(true);
      jest.useRealTimers();
    });
  });

  describe('onSearch', () => {
    let component: AppComponent;
    let mockRenderer: Renderer2;
    let mockElementRef: ElementRef;

    beforeEach(() => {
      mockRenderer = {
        setStyle: jest.fn(),
        createElement: jest.fn(),
        addClass: jest.fn(),
        appendChild: jest.fn(),
        removeChild: jest.fn(),
      } as unknown as Renderer2;

      mockElementRef = {
        nativeElement: {
          querySelector: jest.fn(),
        },
      } as any as ElementRef;

      component = new AppComponent(
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any,
        {} as any
      );
    });

    it('should call searchSubject with event value when search input is not empty', () => {
      const searchValue = 'test search';
      const searchSubjectSpy = jest.spyOn((component as any).searchSubject$, 'next');

      const event = {
        target: {
          value: searchValue,
        },
      } as unknown as Event;

      component.onSearch(event);

      expect(searchSubjectSpy).toHaveBeenCalledWith(searchValue);
    });

    it('should call searchSubject with empty string when search input is empty', () => {
      const searchSubjectSpy = jest.spyOn((component as any).searchSubject$, 'next');

      const event = {
        target: {
          value: '',
        },
      } as unknown as Event;

      component.onSearch(event);

      expect(searchSubjectSpy).toHaveBeenCalledWith('');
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

  it('should set searchText and update search box visibility when conditions are met', fakeAsync(() => {
    component.searchInput = {
      nativeElement: { value: '', focus: jest.fn() },
    };

    component.keepSearchValue$ = new Subject<boolean>();
    component.viewInit$ = new Subject<boolean>();

    component.keepSearchValueOnRefresh();

    component.keepSearchValue$.next(true);
    component.viewInit$.next(true);

    tick(1000);

    expect((component as any).searchText).toBe(mockSearchText);
    expect(component.searchBoxVisible).toBe(true);
    expect(component.searchInput.nativeElement.value).toBe(mockSearchText);
  }));
});
