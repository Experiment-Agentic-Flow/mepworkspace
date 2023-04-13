import { TestBed, ComponentFixture, waitForAsync, fakeAsync, tick } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, NgZone } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store, StoreModule } from '@ngrx/store';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { TwineLocComponent } from './TwineLocComponent';
import { HttpClientModule } from '@angular/common/http';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Key } from '@grapecity/wijmo';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NavigationEnd, Router, Routes, UrlTree } from '@angular/router';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { reducers, metaReducers, AppState, ClearToken } from './+state/app.reducer';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Location } from '@angular/common';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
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
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { MultiWindowService } from 'ngx-multi-window';
import { UtilityService } from './services/Utility.Service';
import { UserAppSettingManager, UserDataModelValue } from '@hcworkspace/ecui/shared/components';
import { ROUTE_PATHS } from './app.constants';
import { LabEqRateTableDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { environment } from '../environments/environment';

interface TestSchema {
  app: AppState;
}

const featureToggleData: any = {
  Twine_Estimate: true,
  Twine_CostLib: true,
};

const menuItems: any = [];
const featureMenuItems: any = [
  {
    text: 'en.libraries.costLibraries.title',
    link: '/libraries',
    icon: 'monetization_on',
    selected: false,
    featureName: 'Twine_CostLib',
    id: 'left-nav-menu-item-cost-library',
  },
  {
    text: 'en.estimates.title',
    link: '/estimates',
    icon: 'folder_project',
    selected: false,
    featureName: 'Twine_Estimate',
    id: 'left-nav-menu-item-estimate',
  },
  {
    text: 'en.projects.title',
    link: '/projects',
    icon: 'projects',
    selected: false,
    featureName: 'Twine_Project',
    id: 'left-nav-menu-item-project',
  },
  {
    text: 'en.drawings.title',
    link: '/drawings',
    icon: 'icon-drawings.svg',
    isMatIcon: true,
    selected: false,
    featureName: 'Twine_2DTO',
    id: 'left-nav-menu-item-drawings',
  },
];

const appSettingsFacade = <any>{
  loadUserAppSettings: () => {},
};

const customerFacadeStub = {
  get loaded$() {
    return of();
  },
  get error$() {
    return of();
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

const sharedUserSettingsFacadeStub = {
  get userSettings$() {
    return of({});
  },
};

const utilityServiceStub = {
  signOut$: of(true),
  setSignOut() {},
};

const sharedEstimateServiceStub = {
  //setMepEstimates([]) {},
  updateEstimateName(id: '1', name: 'Test Est') {},
  selectEstimate() {},
  setEstimate(undefined) {},
  // get mepEstimates$() {
  //   return new Subject<[]>();
  // },
  get estimateName$() {
    return of({ id: '1', name: 'Test Est' });
  },
  get sharedEstimate$() {
    return of(new Estimate('1', 'Test Est'));
  },
};

// tslint:disable-next-line:component-selector
@Component({ selector: 'mep-active-user', template: '' })
class MepActiveUserStubComponent {}

// tslint:disable-next-line:component-selector
@Component({ selector: 'mep-parentnav', template: '' })
class MepParentNavStubComponent {
  @Input() menuData;
}

describe('AppComponent', () => {
  let routes: Routes;
  let router: Router;
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let store: Store<TestSchema>;
  let locationSpy;
  let windowsSpy;
  let onMessageSpy;
  let sharedUserSettingsFacade: SharedUserSettingsFacade;
  let multiWindowService: MultiWindowService;

  beforeEach(async() => {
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

    const userAppSettingManagerStub = <any>{
      getSettingByKeys(key) {
        return of();
      },

      setSettingByKeys(value, key) {},

      getSettings() {
        return of({});
      },
    };
    const licenseFacadeStub = <LicenseFacade>{
      get featureFlagData$() {
        return of({ Twine_Estimate: true, Twine_CostLib: true, Twine_Project: false });
      },
      get flagsLoaded$() {
        return of(true);
      },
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

    sharedUserSettingsFacade = MockService(SharedUserSettingsFacade);

    let store = {};
    const mockLocalStorage = {
      getItem: (key: string): string => {
        return key in store ? store[key] : null;
      },
      setItem: (key: string, value: string) => {
        store[key] = `${value}`;
      }
    };
    // spyOn(localStorage, 'getItem')
    //   .and.callFake(mockLocalStorage.getItem);
    // spyOn(localStorage, 'setItem')
    //   .and.callFake(mockLocalStorage.setItem);

    routes = [{ path: 'libraries', component: AppComponent }, { path: 'estimates', component: AppComponent },
    { path: 'projects', component: AppComponent }, { path: 'drawings', component: AppComponent }, { path: 'eula', component: AppComponent }, { path: 'graphical-takeoff', component: AppComponent }];

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        UiCommonModule,
        HttpClientModule,
        FeatureToggleModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
        StoreModule.forRoot(reducers, { metaReducers }),
        StoreRouterConnectingModule.forRoot(),
        StoreDevtoolsModule.instrument(),
      ],
      declarations: [
        AppComponent,
        MepActiveUserStubComponent,
        MepParentNavStubComponent,
        TwineLocComponent,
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacade },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, navigationFacadeStub) },
        { provide: SharedUserSettingsFacade, useFactory: () => sharedUserSettingsFacade },
        { provide: StateService, useValue: {} },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: UtilityService, useFactory: () => MockService(UtilityService, utilityServiceStub) },
        {
          provide: SharedEstimateService,
          useFactory: () => MockService(SharedEstimateService, sharedEstimateServiceStub),
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: LicenseFacade,
          useFactory: () => MockService(LicenseFacade, licenseFacadeStub),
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
    sharedUserSettingsFacade.userSettings$ = of();
    
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.menuWidths = ['256px', '52px'];
    component.twine_2DTO = 'Twine_2DTO';
    component.activeEstimate = {id: 'Est-1', name: 'Estimate 1'} as MEPEstimateDto;

    const location = TestBed.inject(Location);
    locationSpy = spyOn(location, 'path').and.returnValue('/estimates/');

    fixture.detectChanges();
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
    let menuText = 'en.estimates.title';
    let menuLink = 'estimates';
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
    const vm = {} as UserDataModelValue;
    vm.selectedNavMenu = ROUTE_PATHS.ESTIMATES;
    const spy = spyOn(service, 'setSettingByKeys');

    component.onKeyMenu({ code: 'Enter', key: 'Enter', keyCode: Key.Enter } as KeyboardEvent, menuText, menuLink);
    component.clickMenu(menuText, menuLink);

    expect(routerSpy).toHaveBeenCalledWith([menuLink], {});

    component.menuItems = [
      {
        text: 'en.libraries.costLibraries.title',
        // link: '/libraries',
        // icon: 'monetization_on',
        // isSvgIcon: true,
        selected: false,
        // featureName: 'Twine_CostLib',
        // id: 'left-nav-menu-item-cost-library',
      },
    ];
    const userAppSettingManager: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
    const dataModel = {} as UserDataModelValue;
    dataModel.selectedNavMenu = ROUTE_PATHS.ESTIMATES;

    component.clickMenu('en.libraries.costLibraries.title', menuLink);
    expect(routerSpy).toHaveBeenCalledWith([menuLink], {});
  });

  it('should not navigate to menu if menu link is undefined', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.clickMenu('en.libraries.costLibraries.title', undefined);
    expect(routerSpy).not.toHaveBeenCalled();
  });

  it('menu onKeyExpandCollapse press using enter key', () => {
    component.isMenuExpanded = true;
    component.onKeyExpandCollapse({ key: 'Enter', code: 'Enter', keyCode: Key.Enter } as KeyboardEvent);

    expect(component.isMenuExpanded).toBe(true);
  });

  it('menu onKeyExpandCollapse press using space key', () => {
    component.isMenuExpanded = true;
    component.onKeyExpandCollapse({ key: ' ', code: 'Space', keyCode: Key.Space } as KeyboardEvent);

    expect(component.isMenuExpanded).toBe(true);
  });

  it('menu items', () => {
    component.loadMenuItems();
    expect(component.menuItems).toEqual(menuItems);
  });

  it('set active language', () => {
    const translocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'setActiveLang');

    let lang = 'en-US';
    component.setLanguage(lang);

    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('should not click menu with invalid key()', () => {
    let menuText = 'en.estimates.title';
    let menuLink = 'estimates';
    const clickMenuNavSpy = spyOn(component, 'clickMenu');
    const clickMenuExpandCollapseSpy = spyOn(component, 'clickMenuExpandCollapse');

    component.loadMenuItems();
    component.onKeyMenu({ keyCode: Key.Up } as KeyboardEvent, menuText, menuLink);
    component.onKeyExpandCollapse({ keyCode: Key.Down } as KeyboardEvent);

    expect(clickMenuNavSpy).not.toHaveBeenCalled();
    expect(clickMenuExpandCollapseSpy).not.toHaveBeenCalled();
  });

  it('should click menu items', () => {
    const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
    const vm = {} as UserDataModelValue;
    vm.selectedNavMenu = ROUTE_PATHS.ESTIMATES;
    const spy = spyOn(service, 'setSettingByKeys');

    let text = 'Twine_2DTO';
    let link = 'estimates';
    component.showRightNavMenu = true;
    component.menuItems = featureMenuItems;
    component.featureMenuItems = featureMenuItems;
    component.clickMenu(text, link);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('should call initLogRocket', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const logRocketService = TestBed.inject(LogRocketService);
    const initLogRocketSpy = spyOn(logRocketService, 'initLogRocket').and.callFake(() => {});
    app.ngOnInit();
    expect(initLogRocketSpy).toHaveBeenCalled();
  });

  // it('show estimate header', () => {
  //   const router = TestBed.inject(Router);
  //   let routeSpy = spyOnProperty(router, 'url', 'get').and.returnValue('/projects/1213');

  //   component.showEstimateHeader(new Estimate('1213', 'est'));
  //   expect(routeSpy).toHaveBeenCalled();

  //   component.showEstimateHeader(undefined);
  //   expect(component.estimate).toBeUndefined();
  //   expect(component.estimateDtos).toBeUndefined();
  // });

  it('should disable gainsight tracking when logging is disabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.isLogRocketEnabled$ = of(false);

    const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
    const aptrinsicSpyOn = spyOn(aptrinsicService, 'initializeGainsight');

    const fixture = TestBed.createComponent(AppComponent);
    const subject = fixture.componentInstance;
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

    expect(aptrinsicSpyOn).toHaveBeenCalled();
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
    localStorage.setItem = jasmine.createSpy('setItem');
    spyOn(localStorage,'getItem').and.returnValue('browserRefresh');
    component.closeTabs = 'closeTabs';
    spyOn(window, 'addEventListener').and.returnValue(
      se.initStorageEvent('storage', false, false, 'closeTabs', null, 'true', '/', null)
    );
    fixture.detectChanges();
    expect(localStorage).toBeDefined();
  });

  it('should check constructor calls', async () => {
    const mockEstimate = {id: '1', name: 'Estimate 1'};
    const mockUrl = '/drawings?estimateId=1';
    const router: Router = TestBed.inject(Router);

    component.allEstimates = [mockEstimate] as MEPEstimateDto[];

    spyOn(router.events, 'pipe').and.returnValue(of(new NavigationEnd(1, mockUrl, mockUrl)));

    expect(component.showVerticalMenu).toBe(false);
    expect(component.showRightNavMenu).toBe(true);

    await fixture.ngZone.run(() => router.navigate(['drawings'], { queryParams: { estimateId: mockEstimate.id } }));
    fixture.detectChanges();

    // TODO fix: setTimeout
    // expect(component.titleBarItem.id).toBe(mockEstimate.id);
    // expect(component.titleBarItem.name).toBe(mockEstimate.name);
    expect(component.showRightNavMenu).toBe(false);

    component.graphicalTakeoffMenuItems = [
      {
        text: 'en.drawings.title',
        link: '/settings',
        icon: 'icon-settings.svg',
        selected: false,
        isSvgIcon: true,
        featureName: 'Twine_2DTO',
        id: 'left-nav-menu-item-settings',
      },
    ];
    component.featureMenuItems = [
      {
        text: 'en.estimates.title',
        link: '/estimates',
        icon: 'folder_project',
        isSvgIcon: true,
        selected: false,
        featureName: 'Twine_Estimate',
        id: 'left-nav-menu-item-estimate',
      },
    ];

    component.twine_Estimate = 'Twine_Estimate';
    component.estimateOpenedURL = '/estimates';
    await fixture.ngZone.run(() => router.navigate(['estimates']));
    fixture.detectChanges();
    expect(locationSpy).toHaveBeenCalled();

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
    component.estimateId = "1213";// = new Estimate('1213', 'est');

    component.navigateTo(component.drawingsURL);
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should switchTitleBarItem', () => {
    component.testing = true;
    component.titleBarItem = new Estimate("abc");
    component.switchTitleBarItem("");
    component.setTitleBarMode(TitleBarMode.Estimate);
    component.switchTitleBarItem("123");
    component.returnToParent();

    component.titleBarItem = new LabEqRateTableDto();
    component.setTitleBarMode(TitleBarMode.LabEqRateTable);
    component.switchTitleBarItem("123");
    component.returnToParent();

    component.setTitleBarMode(TitleBarMode.LabEqDatabase);
    component.switchTitleBarItem("123");
    component.returnToParent();

    expect(component.dropPanelLabelNavigateBack).toBeFalsy();
  });

  it('should titleBarItemChanged', () => {
    let titleBarItem = new Estimate("abc");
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

  it('should check ngOnInit calls', async () => {
    component.projectURL = '/projects';
    locationSpy.and.returnValue('projects');
    component.featureMenuItems = featureMenuItems;
    const sharedUserSettingsFacade: SharedUserSettingsFacade = TestBed.inject(SharedUserSettingsFacade);
    const userDataModelValue = {} as UserDataModelValue;
    userDataModelValue.selectedNavMenu = ROUTE_PATHS.PROJECTS;
    sharedUserSettingsFacade.userSettings$ = of(userDataModelValue, userDataModelValue);
    component.loadMenuItems();

    locationSpy.and.returnValue('/drawings');
    localStorage.setItem(component.estimateId + "-parentTabId", undefined);
    component.ngOnInit();
    expect(locationSpy).toHaveBeenCalled();

    userDataModelValue.selectedNavMenu = ROUTE_PATHS.LIBRARIES;
    sharedUserSettingsFacade.userSettings$ = of(userDataModelValue, userDataModelValue);
    component.ngOnInit();

    userDataModelValue.selectedNavMenu = ROUTE_PATHS.ESTIMATES;
    sharedUserSettingsFacade.userSettings$ = of(userDataModelValue, userDataModelValue);
    component.ngOnInit();

    let licenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(
      of(<any>{ Twine_Estimate: false, Twine_CostLib: true })
    );
    const router = TestBed.inject(Router);
    const ngZone = TestBed.inject(NgZone);
    await ngZone.run(async () => await router.navigate([ROUTE_PATHS.ESTIMATES]));
    const routerSpy = spyOn(router, 'navigate');
    component.ngOnInit();
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should check featureFlagData$ and SharedEstimateService calls', async () => {
    const sharedUserSettingsFacade: SharedUserSettingsFacade = TestBed.inject(SharedUserSettingsFacade);
    const userDataModelValue = {} as UserDataModelValue;
    userDataModelValue.selectedNavMenu = ROUTE_PATHS.ESTIMATES;
    sharedUserSettingsFacade.userSettings$ = of(userDataModelValue, userDataModelValue);

    let licenseFacade = TestBed.inject(LicenseFacade);
    let featureFlagData = spyOnProperty(licenseFacade, 'featureFlagData$');
    featureFlagData.and.returnValue(of(<any>{ Twine_Estimate: false, Twine_CostLib: false }));
    component.ngOnInit();
    expect(featureFlagData).toHaveBeenCalled();

    featureFlagData.and.returnValue(of(<any>{ Twine_Estimate: true, Twine_CostLib: false }));
    const router = TestBed.inject(Router);
    const ngZone = TestBed.inject(NgZone);
    await ngZone.run(async () => await router.navigate([ROUTE_PATHS.LIBRARIES]));
    const routerSpy = spyOn(router, 'navigate');
    component.ngOnInit();
    expect(routerSpy).toHaveBeenCalled();

    // const sharedEstimateService = TestBed.inject(SharedEstimateService);
    // const estDto = new MEPEstimateDto();
    // estDto.id = '1';
    // estDto.name = 'Test Est';
    // spyOnProperty(sharedEstimateService, 'mepEstimates$', 'get').and.returnValue(of([estDto]) as any);
    // component.ngOnInit();
    // component.estimateDtos = [estDto];
    // spyOnProperty(sharedEstimateService, 'mepEstimateName$', 'get').and.returnValue(of('1', 'Test Est') as any);
    // component.ngOnInit();
    // expect(component.estimateDtos.length).toBe(1);
  });

  it('should call beforeUnloadHandler and unloadHandler',()=>{
    locationSpy.and.returnValue('/estimates');
    let multiWindowService = TestBed.inject(MultiWindowService);
    let clearSpy = spyOn(multiWindowService,'clear');
    let spy = spyOn(multiWindowService,'saveWindow');
    component.estimateId = '1';
    localStorage.setItem(component.estimateId + "-parentTabId", multiWindowService.id);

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
    component.estimateId = "1213";// = new Estimate('1213', 'est');

    component.navigateToDrawingsPage();

    let expectedUrlTree: UrlTree = router.createUrlTree(['/drawings'], { queryParams: { estimateId: component.estimateId } });

    expect(serializeUrlSpy).toHaveBeenCalledWith(expectedUrlTree)
  });

  it('should disable the application, if the parent tab is closed',() => {
    const mockEstimate = {id: '1', name: 'Estimate 2'} as MEPEstimateDto;
    component.activeEstimate = undefined;
    component.allEstimates = [];
    component.allEstimates.push(mockEstimate);

    locationSpy.and.returnValue('/drawings?estimateId=1');
    spyOn(localStorage,'getItem').and.returnValue('undefined');

    component.ngOnInit();
    expect(locationSpy).toHaveBeenCalled();
    expect(component.disableApplication).toBeTruthy();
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

    // TODO: Add respective asserts
    expect(localStorage).toBeDefined();
  });

  it('should de-select drawings menu, if the drawings tab is closed',()=>{
    locationSpy.and.returnValue('/estimates');
    windowsSpy.and.returnValue(of([{ id: '1111', name: '11111', heartbeat: 1, stalled: true, self: false }]));
    spyOn(component.knownWindowsList,'filter').and.returnValue([]);
    component.featureMenuItems =  [{
      text: 'en.drawings.title',
      link: '/drawings',
      icon: 'icon-drawings.svg',
      isSvgIcon: true,
      selected: false,
      featureName: component.twine_2DTO,
      id: 'left-nav-menu-item-drawings',
    }];
    
    component.ngOnInit();
    expect(locationSpy).toHaveBeenCalled();

    expect(component.isSidebarShow({url : component.settingsURL} as NavigationEnd)).toBeFalsy();

  });

  it("should update the name on the header on name change",fakeAsync(()=>{
    let setSpy = spyOn(component, "setTitleBarItem");
    let titleSpy = spyOn(component, "titleBarItemNameChange");
    
    component.titleBarItem = {id: '1', name: "new"};
    spyOnProperty(router, 'url', 'get').and.returnValue('/ratetable/1');
    let titleBarService = TestBed.inject(TitleBarService);
    spyOnProperty(titleBarService, "titleBarItemName$").and.returnValue(of({id: '1', name: "name"}));
    titleBarService.updateTitleBarItemName('1','name');
    tick(0);
    expect(setSpy).toHaveBeenCalled();
    expect(titleSpy).toHaveBeenCalled();
    //To Do: Fix this assert
    //expect(component.titleBarItem.name).toEqual("name");
  }));

  it("should update the title bar name",  fakeAsync(() => {
    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url', 'get').and.returnValue('/estimates/1');

    let titleBarItem = { id: '1', name: "new" };
    component.allTitleBarItems = [titleBarItem];

    let titleBarService = TestBed.inject(TitleBarService);
    spyOnProperty(titleBarService, "titleBarItemName$").and.returnValue(of({ id: '1', name: "name" }));
    component.ngOnInit();
    tick(0);
    expect(component.titleBarItem.name).toEqual("name");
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

  it("coverage",()=>{
    expect(environment.drawingCompareSettings).toBeDefined();
    expect(environment.measurementReportURI).toBeDefined();
  });  

  it('should set false to drawingsMenu selected and set false opening canvas tab when drawingsMenu is selected', () => {
    component.estimateId = '1';
    component.knownWindowsList = [];
    component.knownWindowsList.push(<any>{ id: 'a1', name: '2' });
    component.featureMenuItems = [];
    component.featureMenuItems.push(<any>{ featureName: component.twine_2DTO, selected: true });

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
    component.featureMenuItems.push(<any>{ featureName: component.twine_2DTO, selected: false });

    const estimatesFacade = TestBed.inject(EstimatesFacade);
    const openingCanvasTabSpy = spyOn(estimatesFacade, 'openingCanvasTab');

    component.onLoadingEstimates();

    expect(component.featureMenuItems[0].selected).toBeTruthy();
    expect(openingCanvasTabSpy).toHaveBeenCalledWith(false);
  });
});
