import { TestBed, ComponentFixture, fakeAsync, tick } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input } from '@angular/core';
import { Store, StoreModule } from '@ngrx/store';
import { EMPTY, of, BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';
import { provideHttpClient } from '@angular/common/http';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NavigationEnd, Router, RouterModule, Routes, UrlTree } from '@angular/router';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { reducers, metaReducers } from './+state/app.reducer';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Location } from '@angular/common';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import {
  ComboTitleComponent,
  HeaderComponent,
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
import { MultiWindowService } from 'ngx-multi-window';
import { UtilityService } from './services/Utility.Service';
import { ROUTE_PATHS } from './app.constants';
import { LabEqRateTableDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { environment } from '../environments/environment';
import LocalStore from 'devextreme/data/local_store';
import { CompanySetupFacade } from './+state/company-setup/company-setup.facade';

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
    icon: 'icon-drawings.svg',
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
  let router: Router;
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let locationSpy;
  let windowsSpy;
  let onMessageSpy;
  let multiWindowService: MultiWindowService;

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

    multiWindowService = MockService(MultiWindowService);
    const knownWindow = { id: '1', name: '1', heartbeat: 1, stalled: true, self: false };
    const windows = [
      {
        heartbeat: 1652242443509,
        id: 'h61y4r1zgorse',
        name: '1',
        self: false,
        stalled: false,
      },
    ];
    windowsSpy = spyOn(multiWindowService, 'onWindows').and.returnValue(of([knownWindow]));
    spyOn(multiWindowService, 'getKnownWindows').and.returnValue(windows);
    onMessageSpy = spyOn(multiWindowService, 'onMessage').and.returnValue(of(<any>{}));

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
        SnackbarComponent,
        HeaderComponent,
        IconButtonComponent,
        UserAvatarComponent,
        PrimaryButtonComponent,
        SpinnerComponent,
        ComboTitleComponent,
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
        { provide: MultiWindowService, useValue: multiWindowService },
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
      ],
    }).compileComponents();
    store = TestBed.inject(Store);
    router = TestBed.inject(Router);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.menuWidths = ['256px', '52px'];
    component.activeEstimate = { id: 'Est-1', name: 'Estimate 1' } as MEPEstimateDto;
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

  it('should create the app', () => {
    const subject = fixture.debugElement.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should expand menu', () => {
    component.isMenuExpanded = true;
    component.clickMenuExpandCollapse();

    expect(component.isMenuExpanded).toBe(true);
  });

  it('navigation menu expand width', () => {
    component.isMenuExpanded = true;
    component.navMenuWidth();

    expect(component.menuWidth).toBe('256px');
  });

  it('navigation menu collapsed width', () => {
    component.isMenuExpanded = false;
    component.navMenuWidth();

    expect(component.menuWidth).toBe('52px');
  });

  it('menu onKey press using enter key', () => {
    let menuId = 'left-nav-menu-item-estimate';
    let menuLink = 'estimates';
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.onKeyMenu({ key: KeyboardEventKey.Enter } as KeyboardEvent, menuId, menuLink);
    component.clickMenu(menuId, menuLink);

    expect(routerSpy).toHaveBeenCalledWith([menuLink], {});
  });

  it('should not navigate to menu if menu link is undefined', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.clickMenu('left-nav-menu-item-cost-library', undefined);
    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('menu onKeyExpandCollapse press using enter key', () => {
    component.isMenuExpanded = true;
    component.onKeyExpandCollapse({ key: KeyboardEventKey.Enter } as KeyboardEvent);

    expect(component.isMenuExpanded).toBe(true);
  });

  it('menu onKeyExpandCollapse press using space key', () => {
    component.isMenuExpanded = true;
    component.onKeyExpandCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);

    expect(component.isMenuExpanded).toBe(true);
  });

  it('set active language', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'setActiveLang');

    let lang = 'en-US';
    component.setLanguage(lang);

    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('should not click menu with invalid key()', () => {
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

  it('should click menu items', () => {
    const spy = spyOn(component, 'navigateTo');
    let menuId = 'left-nav-menu-item-estimate';
    let link = 'estimates';
    component.showRightNavMenu = true;
    component.featureMenuItems = featureMenuItems;
    component.clickMenu(menuId, link);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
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

  it('should check addEventListener', () => {
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'closeTabs',
        newValue: 'true',
      })
    );

    let se = document.createEvent('StorageEvent');
    se.initStorageEvent('storage', false, false, 'closeTabs', null, 'true', '/', null);
    window.dispatchEvent(se);
    //localStorage.setItem = jasmine.createSpy('setItem');
    //spyOn(localStorage, 'getItem').and.returnValue('browserRefresh');
    component.closeTabs = 'closeTabs';
    spyOn(window, 'addEventListener').and.returnValue(
      se.initStorageEvent('storage', false, false, 'closeTabs', null, 'true', '/', null)
    );
    fixture.detectChanges();
    expect(localStorage).toBeDefined();
  });

  it('should check constructor calls', async () => {
    const mockEstimate = { id: '1', name: 'Estimate 1' };
    const mockUrl = '/drawings?estimateId=1';
    const router: Router = TestBed.inject(Router);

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
    expect(localStorage).toBeDefined();
  });

  it('should check constructor calls for graphical-takeoff', async () => {
    const mockEstimate = { id: '1', name: 'Estimate 1' };
    const mockUrl = '/graphical-takeoff';
    const router: Router = TestBed.inject(Router);

    component.allEstimates = [mockEstimate] as MEPEstimateDto[];
    localStorage.setItem('estimateId', mockEstimate.id);

    spyOn(router.events, 'pipe').and.returnValue(of(new NavigationEnd(1, mockUrl, mockUrl)));

    expect(component.showVerticalMenu).toBe(false);
    expect(component.showRightNavMenu).toBe(true);

    await fixture.ngZone.run(() => router.navigate(['graphical-takeoff']));
    fixture.detectChanges();

    expect(component.showRightNavMenu).toBe(false);
    expect(component.estimateId).toBe(mockEstimate.id);

    window.dispatchEvent(new Event('unload'));
    fixture.detectChanges();
    expect(localStorage).toBeDefined();
  });

  it('should hide signout button for graphical takeoff page', async () => {
    expect(component.showRightNavMenu).toBe(true);

    const router: Router = TestBed.inject(Router);
    await fixture.ngZone.run(() => router.navigate(['graphical-takeoff']));

    expect(component.showRightNavMenu).toBe(false);
  });

  it('should navigate', () => {
    component.drawingsURL = '/drawings';
    component.estimateOpenedURL = '/estimates/';
    const location = TestBed.inject(Location);
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'serializeUrl');
    component.estimateId = '1213'; // = new Estimate('1213', 'est');

    component.navigateTo(component.drawingsURL);
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should switchTitleBarItem', () => {
    component.testing = true;
    component.titleBarItem = new Estimate('abc');
    component.switchTitleBarItem('');
    component.setTitleBarMode(TitleBarMode.Estimate);
    component.switchTitleBarItem('123');
    component.returnToParent();

    component.titleBarItem = new LabEqRateTableDto();
    component.setTitleBarMode(TitleBarMode.LabEqRateTable);
    component.switchTitleBarItem('123');
    component.returnToParent();

    component.setTitleBarMode(TitleBarMode.LabEqDatabase);
    component.switchTitleBarItem('123');
    component.returnToParent();

    expect(component.dropPanelLabelNavigateBack).toBeFalsy();
  });

  it('should titleBarItemChanged', () => {
    let titleBarItem = new Estimate('abc');
    component.titleBarItemChanged(undefined);
    component.setTitleBarMode(TitleBarMode.Estimate);
    component.titleBarItemChanged(titleBarItem);
    component.titleBarItemNameChange(undefined);
    component.titleBarItemNameChange(titleBarItem);

    component.allTitleBarItems = [titleBarItem];
    component.titleBarItemNameChange(titleBarItem);
    component.setTitleBarMode(TitleBarMode.LabEqDatabase);
    component.titleBarItemChanged(titleBarItem);
    component.setTitleBarMode(TitleBarMode.LabEqRateTable);
    component.titleBarItemChanged(titleBarItem);
    expect(component.titleBarItem).toBe(undefined);
  });

  describe('ngOnInit', () => {
    beforeEach(() => {
      component.featureMenuItems = featureMenuItems;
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
      localStorage.setItem(component.estimateId + '-parentTabId', undefined);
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

    it('should disable the application, if the parent tab is closed', () => {
      const mockEstimate = { id: '1', name: 'Estimate 2' } as MEPEstimateDto;
      component.activeEstimate = undefined;
      component.allEstimates = [mockEstimate] as MEPEstimateDto[];

      locationSpy.and.returnValue('/drawings?estimateId=1');
      localStorage.setItem(mockEstimate.id + '-parentTabId', 'undefined');

      component.ngOnInit();
      expect(locationSpy).toHaveBeenCalled();
      expect(component.disableApplication).toBeTruthy();
    });

    it('should de-select drawings menu, if the drawings tab is closed', () => {
      locationSpy.and.returnValue('/estimates');
      windowsSpy.and.returnValue(of([{ id: '1111', name: '11111', heartbeat: 1, stalled: true, self: false }]));
      spyOn(component.knownWindowsList, 'filter').and.returnValue([]);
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

      component.ngOnInit();
      expect(locationSpy).toHaveBeenCalled();

      expect(component.isSidebarShow({ url: component.settingsURL } as NavigationEnd)).toBeFalsy();
    });

    it('should update the title bar name', fakeAsync(() => {
      const router = TestBed.inject(Router);
      spyOnProperty(router, 'url', 'get').and.returnValue('/estimates/1');

      let titleBarItem = { id: '1', name: 'new' };
      component.allTitleBarItems = [titleBarItem];

      let titleBarService = TestBed.inject(TitleBarService);
      spyOnProperty(titleBarService, 'titleBarItemName$').and.returnValue(of({ id: '1', name: 'name' }));
      component.ngOnInit();
      tick(0);
      expect(component.titleBarItem.name).toEqual('name');
    }));

    it('should call initLogRocket', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;
      const logRocketService = TestBed.inject(LogRocketService);
      const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => {});
      app.ngOnInit();
      expect(initLogRocketSpy).toHaveBeenCalled();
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

  it('should call beforeUnloadHandler and unloadHandler', () => {
    locationSpy.and.returnValue('/estimates');
    let multiWindowService = TestBed.inject(MultiWindowService);
    let clearSpy = spyOn(multiWindowService, 'clear');
    let spy = spyOn(multiWindowService, 'saveWindow');
    component.estimateId = '1';
    localStorage.setItem(component.estimateId + '-parentTabId', multiWindowService.id);

    component.beforeUnloadHandler(undefined);
    expect(locationSpy).toHaveBeenCalled();
    expect(clearSpy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();

    component.unloadHandler(undefined);
    expect(locationSpy).toHaveBeenCalled();
    expect(clearSpy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
  });

  it('should open drawings page in new window when 2d takeoff button dialog applied', () => {
    const router = TestBed.inject(Router);
    const serializeUrlSpy = spyOn(router, 'serializeUrl');
    spyOn(window, 'open');
    component.estimateId = '1213'; // = new Estimate('1213', 'est');

    component.navigateToDrawingsPage();

    let expectedUrlTree: UrlTree = router.createUrlTree(['/drawings'], {
      queryParams: { estimateId: component.estimateId },
    });

    expect(serializeUrlSpy).toHaveBeenCalledWith(expectedUrlTree);
  });

  it('should reset the parent tab Id if the estimator navigates to estimates page', () => {
    let mockEstimate = { id: '1', name: 'Estimate 2' } as MEPEstimateDto;
    let mockMultiWindowServiceId = 'm1';
    spyOnProperty(multiWindowService, 'id', 'get').and.returnValue(mockMultiWindowServiceId);

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.knownWindowsList = [];
    component.knownWindowsList.push(<any>{ id: '1', name: mockMultiWindowServiceId });
    component.estimateId = mockEstimate.id;
    spyOn(component, 'getEstimateIdByWindowId').and.returnValue(mockEstimate.id);

    const resetParentTabIdSpy = spyOn(component, 'resetParentTabId');
    locationSpy.and.returnValue(component.estimateURL);
    fixture.detectChanges();

    expect(resetParentTabIdSpy).toHaveBeenCalledWith(mockEstimate.id);
  });

  it('should reset the parent tab Id if the estimator navigates away from his current estimate', () => {
    let mockEstimate = { id: '1', name: 'Estimate 2' } as MEPEstimateDto;
    let mockMultiWindowServiceId = 'm1';
    spyOnProperty(multiWindowService, 'id', 'get').and.returnValue(mockMultiWindowServiceId);

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.knownWindowsList = [];
    component.knownWindowsList.push(<any>{ id: '1', name: mockMultiWindowServiceId });
    component.estimateId = mockEstimate.id;
    spyOn(component, 'getEstimateIdByWindowId').and.returnValue(mockEstimate.id);

    const resetParentTabIdSpy = spyOn(component, 'resetParentTabId');
    locationSpy.and.returnValue(component.projectURL);
    fixture.detectChanges();

    expect(resetParentTabIdSpy).toHaveBeenCalledWith(mockEstimate.id);
  });

  it('should reset the parent tab Id if the estimator navigates to different project estimate', () => {
    let mockEstimate = { id: '1', name: 'Estimate 1' } as MEPEstimateDto;
    let mockMultiWindowServiceId = 'm1';
    const estimateGuid = '23a817ed-fdbf-4359-8fae-9643fee702b2';
    spyOnProperty(multiWindowService, 'id', 'get').and.returnValue(mockMultiWindowServiceId);

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.knownWindowsList = [];
    component.knownWindowsList.push(<any>{ id: '1', name: mockMultiWindowServiceId });
    component.estimateId = mockEstimate.id;
    spyOn(component, 'getEstimateIdByWindowId').and.returnValue(mockEstimate.id);

    const resetParentTabIdSpy = spyOn(component, 'resetParentTabId');
    locationSpy.and.returnValue(`/projects/p1/estimates/${estimateGuid}`);
    fixture.detectChanges();

    expect(resetParentTabIdSpy).toHaveBeenCalledWith(estimateGuid);
  });

  it('should reset the parent tab Id when navigate to another opened estimate from current project estimate', () => {
    let mockEstimate = { id: '1', name: 'Estimate 1' } as MEPEstimateDto;
    let mockMultiWindowServiceId = 'm1';
    const estimateGuid = '23a817ed-fdbf-4359-8fae-9643fee702b2';
    spyOnProperty(multiWindowService, 'id', 'get').and.returnValue(mockMultiWindowServiceId);

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.knownWindowsList = [];
    component.knownWindowsList.push(<any>{ id: '1', name: mockMultiWindowServiceId });

    const sharedEstimateServiceStub = TestBed.inject(SharedEstimateService);
    spyOnProperty(sharedEstimateServiceStub, 'sharedEstimate$', 'get').and.returnValue(
      of(<any>{
        id: estimateGuid,
        name: 'Est 2',
      })
    );
    spyOn(component, 'getEstimateIdByWindowId').and.returnValue(mockEstimate.id);

    const resetParentTabIdSpy = spyOn(component, 'resetParentTabId');
    locationSpy.and.returnValue(`/projects/p1/estimates/${estimateGuid}`);
    fixture.detectChanges();

    expect(resetParentTabIdSpy).toHaveBeenCalledWith(mockEstimate.id);
  });

  it('should reset parent tab Id', () => {
    const estimateId = '1';
    component.resetParentTabId(estimateId);

    expect(localStorage).toBeDefined();
  });

  it('should update the name on the header on name change', fakeAsync(() => {
    let setSpy = spyOn(component, 'setTitleBarItem');
    let titleSpy = spyOn(component, 'titleBarItemNameChange');

    component.titleBarItem = { id: '1', name: 'new' };
    spyOnProperty(router, 'url', 'get').and.returnValue('/ratetable/1');
    let titleBarService = TestBed.inject(TitleBarService);
    spyOnProperty(titleBarService, 'titleBarItemName$').and.returnValue(of({ id: '1', name: 'name' }));
    titleBarService.updateTitleBarItemName('1', 'name');
    tick(0);
    expect(setSpy).toHaveBeenCalled();
    expect(titleSpy).toHaveBeenCalled();
  }));

  it('should update estimates store and title bar item when est info name changes', () => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.activeEstimate = <any>{ id: '1234' };

    let estimatesFacade = TestBed.inject(EstimatesFacade);
    let updateEstimateSpy = spyOn(estimatesFacade, 'updateEstimate');
    let mockEstimate = <MEPEstimateDto>{ id: '1234', name: 'Est 1' };

    const message = {
      messageId: '1',
      sendTime: 1,
      senderId: '',
      event: 'updateEstimate',
      recipientId: '12',
      type: 0,
      data: { estimate: mockEstimate },
    };
    onMessageSpy.and.returnValue(of(message));

    fixture.detectChanges();

    expect(updateEstimateSpy).toHaveBeenCalledWith(mockEstimate);
    expect(component.titleBarItem.id).toBe('');
    expect(component.titleBarItem.name).toBe(mockEstimate.name);
  });

  it('coverage', () => {
    expect(environment.drawingCompareSettings).toBeDefined();
  });

  it('should set false to drawingsMenu selected and set false opening canvas tab when drawingsMenu is selected', () => {
    component.estimateId = '1';
    component.knownWindowsList = [];
    component.knownWindowsList.push(<any>{ id: 'a1', name: '2' });
    component.featureMenuItems = [];
    component.featureMenuItems.push(<any>{ featureName: component.featureName2DTO, selected: true });

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const openingCanvasTabSpy = spyOn(estimatesFacade, 'openingCanvasTab');

    component.onLoadingEstimates();

    expect(component.featureMenuItems[0].selected).toBeFalsy();
    expect(openingCanvasTabSpy).toHaveBeenCalledWith(false);
  });

  it('should set true to drawingsMenu selected and set false opening canvas tab when drawingsMenu is not selected', () => {
    component.estimateId = '1';
    component.knownWindowsList = [];
    component.knownWindowsList.push(<any>{ id: 'a1', name: '1' });
    component.featureMenuItems = [];
    component.featureMenuItems.push(<any>{ featureName: component.featureName2DTO, selected: false });

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const openingCanvasTabSpy = spyOn(estimatesFacade, 'openingCanvasTab');

    component.onLoadingEstimates();

    expect(component.featureMenuItems[0].selected).toBeTruthy();
    expect(openingCanvasTabSpy).toHaveBeenCalledWith(false);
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
      // Arrange - Set initial spinner state to true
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
      // Arrange - Start with false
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
  describe('isCustomerPage', () => {
    it('should be initialized as false', () => {
      // Act
      fixture = TestBed.createComponent(AppComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      
      // Assert
      expect(component.isCustomerPage).toBe(false);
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
      expect(component.isCustomerPage).toBe(true);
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
      expect(component.isCustomerPage).toBe(false);
    });
  });
});
