import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, provideZoneChangeDetection } from '@angular/core';
import { Store, StoreModule } from '@ngrx/store';
import { EMPTY, of, BehaviorSubject, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { provideHttpClient } from '@angular/common/http';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NavigationEnd, Router, RouterModule, Routes, UrlTree } from '@angular/router';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { reducers, metaReducers } from './+state/app.reducer';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Location } from '@angular/common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import {
  ComboTitleComponent,
  IconButtonComponent,
  PrimaryButtonComponent,
  SnackbarComponent,
  SpinnerComponent,
  TitleBarMode,
  TitleBarService,
  UiCommonModule,
  UserAvatarComponent,
} from '@hcworkspace/ecui/ui-common';
import { MockService } from 'ng-mocks';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { EstimatesFacade, MEPEstimateDto, SharedEstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { UtilityService } from './services/Utility.Service';
import { ROUTE_PATHS } from './app.constants';
import { LabEqRateTableDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { environment } from '../environments/environment';
import LocalStore from 'devextreme/data/local_store';
import { CompanySetupFacade } from './+state/company-setup/company-setup.facade';
import { CommunicationStatusChangedPayload, ConnectionStatus, MultiWindowMessage, MultiWindowManager } from '@hcworkspace/ecui/utils-common';

const featureMenuItems: any = [
  {
    text: 'libraries.costLibraries.title',
    link: '/libraries',
    icon: 'monetization_on',
    selected: false,
    featureName: 'CostLibrary',
    id: 'left-nav-menu-item-cost-library',
  },
  {
    text: 'estimates.title',
    link: '/estimates',
    icon: 'folder_project',
    selected: false,
    featureName: 'Estimates',
    id: 'left-nav-menu-item-estimate',
  },
  {
    text: 'projects.title',
    link: '/projects',
    icon: 'projects',
    selected: false,
    featureName: 'Projects',
    id: 'left-nav-menu-item-project',
  },
  {
    text: 'drawings.title',
    link: '/drawings',
    isMatIcon: true,
    selected: false,
    featureName: '2DTO',
    id: 'left-nav-menu-item-drawings',
  },
];

const appSettingsFacade = <any>{
  loadUserAppSettings: () => {},
};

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
  get allEstimates$() {
    return of([]);
  },
  selectedEstimateId$: EMPTY,
  loadAll() {},
  updateEstimate(est: MEPEstimateDto) {},
  openingCanvasTab(open: boolean) {},
};
const aptrinsicServiceStub = {
  initializeGainsight() {},
};

const navigationFacadeStub = {
  get isSidebarExpanded$() {
    return of(true);
  },
};

const utilityServiceStub = {
  signOut$: of(true),
  setSignOut() {},
};

const sharedEstimateServiceStub = {
  updateEstimateName(id: '1', name: 'Test Est') {},
  selectEstimate() {},
  setEstimate(undefined) {},
  get estimateName$() {
    return of({ id: '1', name: 'Test Est' });
  },
  get sharedEstimate$() {
    return of(new Estimate('1', 'Test Est'));
  },
};

const multiWindowManagerStub = {
  multiWindowMessage$: new Subject<MultiWindowMessage>(),
  multiWindowRelationStatusChanged$: new Subject<CommunicationStatusChangedPayload>(),
  scheduleRegisterAsChild: jasmine.createSpy('scheduleRegisterAsChild'),
  sendMessageToChild: jasmine.createSpy('sendMessageToChild'),
  sendMessageToParent: jasmine.createSpy('sendMessageToParent'),
  isAnyChildRegistered: jasmine.createSpy('isAnyChildRegistered'),
  promoteToParent: jasmine.createSpy('promoteToParent').and.returnValue(true),
  registerAsListener: jasmine.createSpy('registerAsListener').and.returnValue(true),
  unregister: jasmine.createSpy('unregister'),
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
  let locationSpy;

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

    spyOnProperty(window, 'localStorage', 'get').and.returnValue(mockLocalStorage);

    const mepAuthenticateFacadeStub = {
      isTrimbleAdmin$: of(false),
      sessionToken$: of({}),
      isLogRocketEnabled$: of(false),
      get sessionAcquired$() {
        return of(true);
      },
      validAuthentication$: of(false),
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
        UserAvatarComponent,
        PrimaryButtonComponent,
        ComboTitleComponent,
        SnackbarComponent,
        IconButtonComponent,
        SpinnerComponent,
        RouterModule.forRoot(routes),
        UiCommonModule,
        FeatureToggleModule,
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
        MepActiveUserStubComponent,
        MepParentNavStubComponent,
      ],
      providers: [
        Store,
        provideHttpClient(),
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacade },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: LocalStore, useFactory: () => mockLocalStorage },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        { provide: MultiWindowManager, useValue: multiWindowManagerStub },
        { provide: UtilityService, useFactory: () => MockService(UtilityService, utilityServiceStub) },
        { provide: CompanySetupFacade, useFactory: () => companySetupFacadeStub },
        {
          provide: SharedEstimateService,
          useFactory: () => MockService(SharedEstimateService, sharedEstimateServiceStub),
        },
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
    multiWindowManagerStub.scheduleRegisterAsChild.calls.reset();
    multiWindowManagerStub.sendMessageToChild.calls.reset();
    multiWindowManagerStub.sendMessageToParent.calls.reset();
    multiWindowManagerStub.isAnyChildRegistered.calls.reset();
    multiWindowManagerStub.promoteToParent.calls.reset();
    multiWindowManagerStub.registerAsListener.calls.reset();
    multiWindowManagerStub.unregister.calls.reset();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.menuWidths = ['256px', '52px'];
    component.features.Estimates = true;
    component.features.CostLibrary = true;
    component.features.Projects = false;
    component.features.TwoDTO = false;

    const location = TestBed.inject(Location);
    locationSpy = spyOn(location, 'path').and.returnValue('/estimates/');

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

  describe('clickMenuExpandCollapse', () => {
    it('should call setIsSidebarExpanded with toggled value when clickMenuExpandCollapse is called', () => {
      const navigationFacade = TestBed.inject(NavigationFacade);
      const spy = spyOn(navigationFacade, 'setIsSidebarExpanded');

      component.isMenuExpanded.set(true);
      component.clickMenuExpandCollapse();
      expect(spy).toHaveBeenCalledWith(false);

      component.isMenuExpanded.set(false);
      component.clickMenuExpandCollapse();
      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('navMenuWidth', () => {
    it('should set menuWidth to expanded width when isMenuExpanded is true', () => {
      component.isMenuExpanded.set(true);
      component.navMenuWidth();

      expect(component.menuWidth).toBe('256px');
    });

    it('should set menuWidth to collapsed width when isMenuExpanded is false', () => {
      component.isMenuExpanded.set(false);
      component.navMenuWidth();

      expect(component.menuWidth).toBe('52px');
    });
  });

  describe('onKeyMenu', () => {
    it('should navigate to menu link when enter key is pressed on menu item', () => {
      const menuId = 'left-nav-menu-item-estimate';
      const menuLink = 'estimates';
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.onKeyMenu({ key: KeyboardEventKey.Enter } as KeyboardEvent, menuId, menuLink);

      expect(routerSpy).toHaveBeenCalledWith([menuLink], {});
    });
  });

  describe('clickMenu', () => {
    it('should not navigate to menu if menu link is undefined', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      component.clickMenu('left-nav-menu-item-cost-library', undefined);
      expect(routerSpy).not.toHaveBeenCalled();
    });

    it('should navigate to menu link and select menu item when menu item is clicked', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const menuId = 'left-nav-menu-item-estimate';
      const link = 'estimates';
      const localMenuItems = featureMenuItems.map(item => ({ ...item }));
      component.showRightNavMenu = true;
      component.featureMenuItems = localMenuItems;

      component.clickMenu(menuId, link);
      fixture.detectChanges();

      expect(routerSpy).toHaveBeenCalledWith([link], {});
      const selectedItem = localMenuItems.find(mi => mi.id === menuId);
      expect(selectedItem?.selected).toBeTrue();
    });
  });

  describe('onKeyExpandCollapse', () => {
    it('menu onKeyExpandCollapse press using enter key', () => { // COVERAGE_ONLY
      component.isMenuExpanded.set(true);
      component.onKeyExpandCollapse({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(component.isMenuExpanded()).toBe(true);
    });

    it('menu onKeyExpandCollapse press using space key', () => { // COVERAGE_ONLY
      component.isMenuExpanded.set(true);
      component.onKeyExpandCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);

      expect(component.isMenuExpanded()).toBe(true);
    });
  });

  describe('setLanguage', () => {
    it('should call setActiveLang with the given language when setLanguage is called', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translationSpy = spyOn(translocoService, 'setActiveLang');

      const lang = 'en-US';
      component.setLanguage(lang);

      expect(translationSpy).toHaveBeenCalledTimes(1);
      expect(translationSpy).toHaveBeenCalledWith(lang);
    });
  });


  describe('switchTitleBarItem', () => {
    it('should switchTitleBarItem', () => { // COVERAGE_ONLY
      component.titleBarItem.set(new Estimate('abc'));
      component.switchTitleBarItem('');
      component.setTitleBarMode(TitleBarMode.Estimate);
      component.switchTitleBarItem('123');
      component.returnToParent();

      component.titleBarItem.set(new LabEqRateTableDto());
      component.setTitleBarMode(TitleBarMode.LabEqRateTable);
      component.switchTitleBarItem('123');
      component.returnToParent();

      component.setTitleBarMode(TitleBarMode.LabEqDatabase);
      component.switchTitleBarItem('123');
      component.returnToParent();

      expect(component.dropPanelLabelNavigateBack).toBeFalsy();
    });
  });

  describe('titleBarItemChanged', () => {
    it('should set titleBarItem to undefined when called with undefined', () => {
      component.titleBarItem.set(new Estimate('abc'));
      component.titleBarItemChanged(undefined);
      expect(component.titleBarItem()).toBeUndefined();
    });

    it('should set titleBarItem to undefined when called with an item whose id is not in the current URL', () => {
      const router = TestBed.inject(Router);
      spyOnProperty(router, 'url', 'get').and.returnValue('/estimates');
      const titleBarItem = new Estimate('abc');

      component.titleBarItemChanged(titleBarItem);

      expect(component.titleBarItem()).toBeUndefined();
      expect(component.allTitleBarItems).toBeUndefined();
    });

    it('should set titleBarItem to the item when its id is found in the current URL', () => {
      const router = TestBed.inject(Router);
      spyOnProperty(router, 'url', 'get').and.returnValue('/estimates/abc');
      const titleBarItem = new Estimate('abc');

      component.titleBarItemChanged(titleBarItem);

      expect(component.titleBarItem()).toBe(titleBarItem);
    });

    it('should update the name of a matching item when titleBarItemNameChange is called with a known id', () => {
      const router = TestBed.inject(Router);
      spyOnProperty(router, 'url', 'get').and.returnValue('/estimates/abc');
      const titleBarItem = new Estimate('abc');
      titleBarItem.name = 'Old Name';
      component.allTitleBarItems = [titleBarItem];

      const result = component.titleBarItemNameChange({ id: 'abc', name: 'New Name' });

      expect(titleBarItem.name).toBe('New Name');
      expect(result).toBe(titleBarItem);
    });

    it('should return the nameAndId as-is when allTitleBarItems is not set', () => {
      component.allTitleBarItems = undefined;
      const nameAndId = { id: 'xyz', name: 'Some Name' };

      const result = component.titleBarItemNameChange(nameAndId);

      expect(result).toBe(nameAndId);
    });
  });
  describe('constructor', () => {
    it('should hide right nav menu and schedule register as child when navigating to drawings', async () => {
      const mockEstimate = { id: '1', name: 'Estimate 1' };
      const mockUrl = '/drawings?estimateId=1';
      const router = TestBed.inject(Router);

      component.allEstimates = [mockEstimate] as MEPEstimateDto[];

      spyOn(router.events, 'pipe').and.returnValue(of(new NavigationEnd(1, mockUrl, mockUrl)));

      expect(component.showVerticalMenu).toBe(false);
      expect(component.showRightNavMenu).toBe(true);

      await fixture.ngZone.run(() => router.navigate(['drawings'], { queryParams: { estimateId: mockEstimate.id } }));
      fixture.detectChanges();

      expect(component.showRightNavMenu).toBe(false);

      component.graphicalTakeoffMenuItems = [
        {
          text: '',
          translocoKey: 'drawings.title',
          link: '/settings',
          icon: 'icon-settings.svg',
          selected: false,
          isSvgIcon: true,
          featureName: component.featureName2DTO,
          id: 'left-nav-menu-item-settings',
        },
      ];
      component.featureMenuItems = [
        {
          text: '',
          translocoKey: 'estimates.title',
          link: '/estimates',
          icon: 'folder_project',
          isSvgIcon: true,
          selected: false,
          featureName: component.featureNameEstimates,
          id: 'left-nav-menu-item-estimate',
        },
      ];

      component.estimateOpenedURL = '/estimates';
      await fixture.ngZone.run(() => router.navigate(['estimates']));
      fixture.detectChanges();
      expect(locationSpy).toHaveBeenCalled();

      window.dispatchEvent(new Event('unload'));
      fixture.detectChanges();
    });

    it('should hide right nav menu when navigating to graphical-takeoff', async () => {
      const mockEstimate = { id: '1', name: 'Estimate 1' };
      const mockUrl = '/graphical-takeoff';
      const router = TestBed.inject(Router);

      component.allEstimates = [mockEstimate] as MEPEstimateDto[];

      spyOn(router.events, 'pipe').and.returnValue(of(new NavigationEnd(1, mockUrl, mockUrl)));

      expect(component.showVerticalMenu).toBe(false);
      expect(component.showRightNavMenu).toBe(true);

      await fixture.ngZone.run(() => router.navigate(['graphical-takeoff']));
      fixture.detectChanges();

      expect(component.showRightNavMenu).toBe(false);
      expect(component.estimateId).toBe(mockEstimate.id);

      window.dispatchEvent(new Event('unload'));
      fixture.detectChanges();
    });

    it('should hide signout button for graphical takeoff page', async () => {
      expect(component.showRightNavMenu).toBe(true);

      const router = TestBed.inject(Router);
      await fixture.ngZone.run(() => router.navigate(['graphical-takeoff']));

      expect(component.showRightNavMenu).toBe(false);
    });
  });

  describe('ngOnInit', () => {
    beforeEach(() => {
      component.loadMenuItems();
    });

    it('should select the projects menu item', async () => {
      component.projectURL = 'projects';
      locationSpy.and.returnValue('/projects');

      component.ngOnInit();
      expect(component.featureMenuItems[2].selected).toBeTruthy();
      expect(component.featureMenuItems[2].featureName).toBe('Projects');
    });

    it('should check behavior of the drawings path', async () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      locationSpy.and.returnValue('/drawings');
      component.ngOnInit();

      expect(locationSpy).toHaveBeenCalled();
      expect(routerSpy).not.toHaveBeenCalled();
    });

    it('should check that the estimate is set', async () => {
      component.ngOnInit();

      expect(component.estimateId).toEqual('1');
    });

    ['/', '/login', '/estimates'].forEach((path) => {
      it('should navigate to libraries is there is no estimates license and the path is ' + path, async () => {
        component.features.CostLibrary = true;
        component.features.Estimates = false;
        const router = TestBed.inject(Router);
        const routerSpy = spyOn(router, 'navigate');
        spyOnProperty(router, 'url', 'get').and.returnValue(path);

        component.ngOnInit();

        expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.LIBRARIES]);
      });
    });

    ['/', '/login', '/libraries'].forEach((path) => {
      it('should navigate to estimates is there is no estimates license and the path is ' + path, async () => {
        component.features.CostLibrary = false;
        component.features.Estimates = true;
        const router = TestBed.inject(Router);
        const routerSpy = spyOn(router, 'navigate');
        spyOnProperty(router, 'url', 'get').and.returnValue(path);

        component.ngOnInit();

        expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.ESTIMATES]);
      });
    });

    it('should navigate to Access forbidden if both estimates and cost library are disabled', async () => {
      component.features.CostLibrary = false;
      component.features.Estimates = false;
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      component.ngOnInit();

      expect(routerSpy).toHaveBeenCalledWith([ROUTE_PATHS.ACCESS_FORBIDDEN]);
    });

    it('should set companyName from CustomerFacade customer account name', () => {
      const testAccountName = 'Test Company';
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;
      app.ngOnInit();

      expect(app.companyName).toEqual(testAccountName);
    });

    it('should update the title bar name', fakeAsync(() => {
      const router = TestBed.inject(Router);
      spyOnProperty(router, 'url', 'get').and.returnValue('/estimates/1');

      let titleBarItem = { id: '1', name: 'new' };
      component.allTitleBarItems = [titleBarItem];

      let titleBarService = TestBed.inject(TitleBarService);
      spyOnProperty(titleBarService, 'titleBarItemName$').and.returnValue(of({ id: '1', name: 'name' }));
      spyOnProperty(titleBarService, 'titleBarItem$').and.returnValue(of({ id: '1', name: 'name' }));
      component.ngOnInit();
      tick(0);
      expect(component.titleBarItem().name).toEqual('name');
    }));

    it('should call initLogRocket', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;
      const logRocketService = TestBed.inject(LogRocketService);
      const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => {});
      app.ngOnInit();
      expect(initLogRocketSpy).toHaveBeenCalled();
    });


    it('should disable gainsight tracking when logging is disabled', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

      const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
      const aptrinsicSpyOn = spyOn(aptrinsicService, 'initializeGainsight');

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
      const aptrinsicSpyOn = spyOn(aptrinsicService, 'initializeGainsight');

      const fixture = TestBed.createComponent(AppComponent);
      const subject = fixture.componentInstance;
      subject.alive = true;
      subject.ngOnInit();

      expect(aptrinsicSpyOn).toHaveBeenCalledWith(environment.aptrinsicKey);
    });

    it('should select the costlibraries menu item if the location is libraries', async () => {
      locationSpy.and.returnValue('libraries');
      component.featureMenuItems = featureMenuItems;
      component.loadMenuItems();

      component.ngOnInit();
      expect(locationSpy).toHaveBeenCalled();
      expect(component.featureMenuItems[0].selected).toBeTruthy();
      expect(component.featureMenuItems[0].featureName).toBe("CostLibrary");
    });

    ['estimates', ''].forEach((path) => {
      it(`should select the estimates menu item if the location is ${path}`, async () => {
        locationSpy.and.returnValue(path);
        component.featureMenuItems = featureMenuItems;
        component.loadMenuItems();
        component.ngOnInit();
        expect(locationSpy).toHaveBeenCalled();
        expect(component.featureMenuItems[1].selected).toBeTruthy();
        expect(component.featureMenuItems[1].featureName).toBe("Estimates");
      });
    });
  });

  describe('multiWindow communication', () => {
    it('should handle multiWindowRelationStatusChanged when connection status changes', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const openingCanvasTabSpy = spyOn(estimatesFacade, 'openingCanvasTab');
      component.estimateId = '123';

      // Find the drawings menu item in featureMenuItems
      component.featureMenuItems = [
        {
          text: '',
          translocoKey: 'drawings.title',
          link: '/drawings',
          icon: 'icon-drawings.svg',
          isSvgIcon: true,
          selected: false,
          featureName: component.featureName2DTO,
          id: 'left-nav-menu-item-drawings',
        },
      ];

      // Simulate a connection established message
      multiWindowManagerStub.multiWindowRelationStatusChanged$.next({
        estimateId: '123',
        connectionStatus: ConnectionStatus.Connected,
        selfWasParent: true,
        selfWasChild: false
      });
      fixture.detectChanges();

      // The drawings menu should be selected and openingCanvasTab should be called
      expect(component.featureMenuItems[0].selected).toBe(true);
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
      expect(component.featureMenuItems[0].selected).toBe(false);
      expect(openingCanvasTabSpy).toHaveBeenCalledWith(false);

      // Simulate a connection pending message
      multiWindowManagerStub.multiWindowRelationStatusChanged$.next({
        estimateId: '123',
        connectionStatus: ConnectionStatus.Pending,
        selfWasParent: true,
        selfWasChild: false
      });
      fixture.detectChanges();

      // The drawings menu should be selected and openingCanvasTab should be called with false
      // (Pending status is treated similarly to Connected - menu is selected but openingCanvasTab(false) is called)
      expect(component.featureMenuItems[0].selected).toBe(true);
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
      const updateEstimateSpy = spyOn(estimatesFacade, 'updateEstimate');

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
      expect(component.titleBarItem()).toEqual({ id: mockEstimate.id, name: mockEstimate.name });
    });
  });

  describe('navigateTo', () => {
    it('should navigate to drawings url', () => {
      // Mock that there's no registered child window
      multiWindowManagerStub.isAnyChildRegistered.and.returnValue(false);

      component.drawingsURL = '/drawings';
      component.estimateOpenedURL = '/estimates/';
      const location = TestBed.inject(Location);
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'serializeUrl');
      component.estimateId = '1213';

      component.navigateTo(component.drawingsURL);
      expect(routerSpy).toHaveBeenCalled();
    });

    it('should open drawings page in new window when 2d takeoff button dialog applied', () => {
      const router = TestBed.inject(Router);
      const serializeUrlSpy = spyOn(router, 'serializeUrl');
      spyOn(window, 'open');
      component.estimateId = '1213';

      // Mock that there's no registered child window
      multiWindowManagerStub.isAnyChildRegistered.and.returnValue(false);

      // Call navigateTo to trigger the private navigateToDrawingsPage method
      component.navigateTo(component.drawingsURL);

      // Verify the MultiWindowManager methods were called
      expect(multiWindowManagerStub.isAnyChildRegistered).toHaveBeenCalled();
      expect(multiWindowManagerStub.promoteToParent).toHaveBeenCalled();

      // Verify URL creation and window opening
      let expectedUrlTree: UrlTree = router.createUrlTree(['/drawings'], {
        queryParams: { estimateId: component.estimateId },
      });
      expect(serializeUrlSpy).toHaveBeenCalledWith(expectedUrlTree);
    });
  });

  describe('isSharedPage', () => {
    beforeEach(() => {
      component.estimateURL = '/estimates';
      component.drawingsURL = '/drawings';
      component.graphicalTakeoffURL = '/graphical-takeoff';
      component.settingsURL = '/settings';
      component.eulaURL = '/eula/download';
    });

    it('should return true when the current path contains drawingsURL', () => {
      // Arrange
      locationSpy.and.returnValue('/drawings/123');

      // Act
      const result = component.isSharedPage;

      // Assert
      expect(result).toBeTruthy();
      expect(locationSpy).toHaveBeenCalled();
    });

    it('should return true when the current path contains graphicalTakeoffURL', () => {
      // Arrange
      locationSpy.and.returnValue('/graphical-takeoff');

      // Act
      const result = component.isSharedPage;

      // Assert
      expect(result).toBeTruthy();
      expect(locationSpy).toHaveBeenCalled();
    });

    it('should return true when the current path contains settingsURL', () => {
      // Arrange
      locationSpy.and.returnValue('/settings');

      // Act
      const result = component.isSharedPage;

      // Assert
      expect(result).toBeTruthy();
      expect(locationSpy).toHaveBeenCalled();
    });

    it('should return true when the current path contains eula', () => {
      // Arrange
      locationSpy.and.returnValue('/eula/downloads');

      // Act
      const result = component.isSharedPage;

      // Assert
      expect(result).toBeTruthy();
      expect(locationSpy).toHaveBeenCalled();
    });

    it('should return false when the current path does not contain any special URLs', () => {
      // Arrange
      locationSpy.and.returnValue('/estimates');

      // Act
      const result = component.isSharedPage;

      // Assert
      expect(result).toBeFalsy();
      expect(locationSpy).toHaveBeenCalled();
    });

    it('should return false when the current path is empty', () => {
      // Arrange
      locationSpy.and.returnValue('');

      // Act
      const result = component.isSharedPage;

      // Assert
      expect(result).toBeFalsy();
      expect(locationSpy).toHaveBeenCalled();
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
      const eventsPipe = spyOn(router.events, 'pipe').and.returnValue(of(navigationEndEvent));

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
      const eventsPipe = spyOn(router.events, 'pipe').and.returnValue(of(navigationEndEvent));

      fixture = TestBed.createComponent(AppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      // Assert
      expect(eventsPipe).toHaveBeenCalled();
      expect(component.isCustomersPage).toBe(false);
    });
  });

  describe('general', () => {
    it('should not call clickMenu or clickMenuExpandCollapse when a non-enter non-space key is pressed', () => {
      let menuId = 'left-nav-menu-item-estimate';
      let menuLink = 'estimates';
      const clickMenuNavSpy = spyOn(component, 'clickMenu');
      const clickMenuExpandCollapseSpy = spyOn(component, 'clickMenuExpandCollapse');

      component.loadMenuItems();
      component.onKeyMenu({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, menuId, menuLink);
      component.onKeyExpandCollapse({ key: KeyboardEventKey.ArrowDown } as KeyboardEvent);

      expect(clickMenuNavSpy).not.toHaveBeenCalled();
      expect(clickMenuExpandCollapseSpy).not.toHaveBeenCalled();
    });

    it('should return the drawingCompareSettings', () => { // COVERAGE_ONLY
      expect(environment.drawingCompareSettings).toBeDefined();
    });
  });

});
