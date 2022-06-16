/* TODO: Revisit Angular 11
import { TestBed, ComponentFixture, waitForAsync } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store, StoreModule } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { TwineLocComponent } from './TwineLocComponent';
import {
  UiCommonModule,
  SnackbarComponent,
  HeaderComponent,
  IconButtonComponent,
  UserAvatarComponent,
  PrimaryButtonComponent,
  SpinnerComponent,
  ComboTitleComponent,
} from '@twineworkspace/ui-common';
import { HttpClientModule } from '@angular/common/http';
import {
  AuthFacade,
  FeatureFacade,
  AppconfigFacade,
  CustomerFacade,
  TwinePersistConfigService,
  featureReducer,
  featureInitialState,
} from '@twineworkspace/twine-persist';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Key } from '@grapecity/wijmo';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Router } from '@angular/router';
import { AppBusy } from './+state/app.actions';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import * as LogRocket from 'logrocket';
import { reducers, metaReducers, AppState, ClearToken } from './+state/app.reducer';
import { Storage } from './+state/app.reducer';
import { MepAuthConfigService } from 'libs/mepauthenticate/src/lib/config/MepAuthConfigService';
import { ApplicationSettingsFacade } from '@twineworkspace/application-settings';
import { MepAuthApi } from '@twineworkspace/mepauthenticate';
import { Estimate } from '@twineworkspace/twineui/estimates/feature';
import { EstimatesFacade } from '@twineworkspace/twineui/estimates/data-access';
import { Location } from '@angular/common';
import { BnNgIdleService } from 'bn-ng-idle';
import { AptrinsicService } from '@twineworkspace/gainsight';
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
];
const featureFacadeStub = {
  get featureFlagData$() {
    return of(featureToggleData);
  },
  get featureFlagsAcquired$() {
    return of();
  },
};

const appConfigFacadeStub = {
  get navMenuExpand$() {
    return of();
  },

  setNavMenuExpand() {
    return of();
  },
};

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

const mepAuthApiStub = {
  get validAuthentication$() {
    return of();
  },
};

const estimatesFacadeStub = <any>{
  get allEstimates$() {
    return of([]);
  },
  loadAll() {},
};
const aptrinsicServiceStub = {
  initializeGainsight() {}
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
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let startNewSessionSpy;
  let store: Store<TestSchema>;

  beforeEach( waitForAsync (() => {
    const authFacadeStub: AuthFacade = <any>{
      get sessionToken$() {
        const now = new Date();
        const expiry = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        return of({ accessToken: 'token123', name: 'twine', email: 'twine', expires: expiry.toString() });
      },
      get isLogRocketEnabled$() {
        return of(true);
      },
      get sessionAcquired$() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        UiCommonModule,
        HttpClientModule,
        FeatureToggleModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot(reducers, { metaReducers }),
        StoreModule.forFeature('feature', featureReducer, { initialState: featureInitialState }),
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
        { provide: TwinePersistConfigService, useValue: { logRocketProjectId: '4ozw0m/twine-localhost' } },
        { provide: MepAuthConfigService, useValue: {} },
        { provide: FeatureFacade, useFactory: () => featureFacadeStub },
        { provide: AppconfigFacade, useFactory: () => appConfigFacadeStub },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacade },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthApi, useFactory: () => mepAuthApiStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub }
      ],
    }).compileComponents();
    store = TestBed.get(Store);
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.menuWidths = ['256px', '52px'];
    fixture.detectChanges();
  });

  it('should create the app', (() => {
    const subject = fixture.debugElement.componentInstance;
    expect(subject).toBeTruthy();
  }));

  it('should expand menu', (() => {
    component.isMenuExpanded = true;
    component.clickMenuExpandCollapse();

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('navigation menu expand width', (() => {
    component.isMenuExpanded = true;
    component.navMenuWidth();

    expect(component.menuWidth).toBe('256px');
  }));

  it('navigation menu collapsed width', (() => {
    component.isMenuExpanded = false;
    component.navMenuWidth();

    expect(component.menuWidth).toBe('52px');
  }));

  it('menu onKey press using enter key', (() => {
    let menuText = 'en.estimates.title';
    let menuLink = 'estimates';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyMenu({ code: 'Enter', key: 'Enter', keyCode: Key.Enter } as KeyboardEvent, menuText, menuLink);
    component.clickMenu(menuText);

    expect(routerSpy).toHaveBeenCalledWith([menuLink]);

    component.menuItems = [
      {
        text: 'en.libraries.costLibraries.title',
        link: '/libraries',
        icon: 'monetization_on',
        selected: false,
        featureName: 'Twine_CostLib',
        id: 'left-nav-menu-item-cost-library',
      },
    ];

    component.clickMenu('en.libraries.costLibraries.title');
    expect(routerSpy).toHaveBeenCalledWith([menuLink]);
  }));

  it('menu onKey press using space key', (() => {
    let menuText = 'unknown text';
    let menuLink = 'estimates';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyMenu({ key: ' ', code: 'Space', keyCode: Key.Space } as KeyboardEvent, menuText, menuLink);
    component.clickMenu(menuText);

    expect(routerSpy).toHaveBeenCalledWith([menuLink]);
  }));

  it('signout application', (() => {
    let externalRedirect = 'externalRedirect';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    localStorage.setItem('auth', JSON.stringify({ token: { idToken: '' } }));
    component.signOut();

    expect(routerSpy).toHaveBeenCalledWith([externalRedirect, { externalUrl: 'undefinedundefinedundefined' }]);
  }));

  it('menu onKeyExpandCollapse press using enter key', (() => {
    component.isMenuExpanded = true;
    component.onKeyExpandCollapse({ key: 'Enter', code: 'Enter', keyCode: Key.Enter } as KeyboardEvent);

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('menu onKeyExpandCollapse press using space key', (() => {
    component.isMenuExpanded = true;
    component.onKeyExpandCollapse({ key: ' ', code: 'Space', keyCode: Key.Space } as KeyboardEvent);

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('menu items', () => {
    component.loadMenuItems();
    expect(component.menuItems).toEqual(menuItems);
    expect(component.featureMenuItems).toEqual(featureMenuItems);
  });

  it('should check ngOnInit calls', (() => {
    // nav Menu Expand
    let appConfigFacade = TestBed.get(AppconfigFacade);
    let isMenuExpand = spyOnProperty(appConfigFacade, 'navMenuExpand$', 'get');
    component.isMenuExpanded = false;
    isMenuExpand.and.returnValue(of(true));

    // window for gainsight
    window['aptrinsic'] = () => {};

    // router event
    const routerStub = TestBed.get(Router);
    routerStub.navigate(['']);

    store.dispatch(new AppBusy(true));

    //Added for UT coverage. Dont know what expect need for this. will do in future
    store.dispatch(new Storage('auth'));
    store.dispatch(new ClearToken());
    const divElement = document.createElement('div');
    const divElementRemoveSpyOn = spyOn(divElement, 'remove');
    spyOn(document, 'getElementById').withArgs('apt-widget').and.returnValue(divElement);
    const persisConfigSpy = TestBed.get(TwinePersistConfigService);
    persisConfigSpy.showAptrinsic = true;

    let featureFacade = TestBed.get(FeatureFacade);
    let featureFlagsAcquired = spyOnProperty(featureFacade, 'featureFlagsAcquired$', 'get');
    let featureFlagData = spyOnProperty(featureFacade, 'featureFlagData$', 'get');
    let licenseApi = TestBed.get(MepAuthApi);
    let validAuthentication = spyOnProperty(licenseApi, 'validAuthentication$', 'get');
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    validAuthentication.and.returnValue(of(true));
    featureFlagsAcquired.and.returnValue(of(true));
    featureFlagData.and.returnValue(of(featureToggleData));
    component.estimateURL = '/estimates/1213';
    component.projectURL = '/projects/1213';
    const location = TestBed.inject(Location);
    let locationSpy = spyOn(location, 'path').and.returnValue('/estimates/1213');

    component.ngOnInit();

    locationSpy.and.returnValue('/projects/1213');
    component.ngOnInit();

    locationSpy.and.returnValue('/libraries/1213');
    component.ngOnInit();

    expect(component.isMenuExpanded).toBe(true);
    expect(divElementRemoveSpyOn).not.toHaveBeenCalled();

    let featureToggleFlags = {
      Twine_Estimate: false,
      Twine_CostLib: true,
    };

    let path = spyOn(router.url, 'includes');
    validAuthentication.and.returnValue(of(true));
    featureFlagsAcquired.and.returnValue(of(true));
    featureFlagData.and.returnValue(of(featureToggleFlags));
    path.and.returnValue(of(true));
    component.ngOnInit();
    expect(routerSpy).toHaveBeenCalled();

    featureToggleFlags = {
      Twine_Estimate: true,
      Twine_CostLib: false,
    };

    validAuthentication.and.returnValue(of(true));
    featureFlagsAcquired.and.returnValue(of(true));
    featureFlagData.and.returnValue(of(featureToggleFlags));
    component.ngOnInit();
    expect(routerSpy).toHaveBeenCalled();

    featureToggleFlags = {
      Twine_Estimate: false,
      Twine_CostLib: false,
    };

    validAuthentication.and.returnValue(of(true));
    featureFlagsAcquired.and.returnValue(of(true));
    featureFlagData.and.returnValue(of(featureToggleFlags));
    component.ngOnInit();
    expect(routerSpy).toHaveBeenCalled();
  }));

  it('should check ngOnInit timeout calls', (() => {
    const bnIdle = TestBed.inject(BnNgIdleService);
    fixture.detectChanges();
    const spy = spyOn(bnIdle, 'startWatching').and.returnValue(of(true));
    component.idleTimeout = 5;
    let externalRedirect = 'externalRedirect';
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    localStorage.setItem('auth', JSON.stringify({ token: { idToken: '' } }));
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
    expect(routerSpy).toHaveBeenCalledWith([externalRedirect, { externalUrl: 'undefinedundefinedundefined' }]);
  }));

  it('should check ngOnInit timeout calls else part', (() => {
    const bnIdle = TestBed.inject(BnNgIdleService);
    fixture.detectChanges();
    const spy = spyOn(bnIdle, 'startWatching').and.returnValue(of(false));
    component.idleTimeout = 5;
    component.ngOnInit();
    expect(spy).toHaveBeenCalled();
  }));

  it('set active language', (() => {
    const translocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'setActiveLang');

    let lang = 'en-US';
    component.setLanguage(lang);

    expect(translationSpy).toHaveBeenCalledTimes(1);
  }));

  it('should not click menu with invalid key()', (() => {
    let menuText = 'en.estimates.title';
    let menuLink = 'estimates';
    const clickMenuNavSpy = spyOn(component, 'clickMenu');
    const clickMenuExpandCollapseSpy = spyOn(component, 'clickMenuExpandCollapse');

    component.onKeyMenu({ keyCode: Key.Up } as KeyboardEvent, menuText, menuLink);
    component.onKeyExpandCollapse({ keyCode: Key.Down } as KeyboardEvent);

    expect(clickMenuNavSpy).not.toHaveBeenCalled();
    expect(clickMenuExpandCollapseSpy).not.toHaveBeenCalled();
  }));

  it('should use LogRocket without logRocketProjectId', (() => {
    let authFacade = TestBed.get(AuthFacade);
    spyOnProperty(authFacade, 'isLogRocketEnabled$', 'get').and.returnValue(of(true));
    const divElement = document.createElement('div');
    const divElementRemoveSpyOn = spyOn(divElement, 'remove');
    spyOn(document, 'getElementById').withArgs('apt-widget').and.returnValue(divElement);

    const startNewSessionSpy = spyOn(LogRocket, 'startNewSession');
    const initSpy = spyOn(LogRocket, 'init');
    const identifySpy = spyOn(LogRocket, 'identify');
    const persisConfigSpy = TestBed.get(TwinePersistConfigService);

    component.ngOnInit();

    expect(divElementRemoveSpyOn).toHaveBeenCalled();
    expect(startNewSessionSpy).toHaveBeenCalled();
    expect(initSpy).toHaveBeenCalledWith(persisConfigSpy.logRocketProjectId);
    expect(identifySpy).toHaveBeenCalledWith('twine', {
      name: 'twine',
      email: 'twine',
    });
  }));

  it('show estimate header', () => {
    const router = TestBed.inject(Router);
    let routeSpy = spyOnProperty(router, 'url', 'get').and.returnValue('/projects/1213');

    component.showEstimateHeader(new Estimate('1213', 'est'));
    expect(routeSpy).toHaveBeenCalled();

    // add this back if we ever do a routed ManageTotalPage
    // routeSpy.and.returnValue('/projects/1213/addons');

    // component.showEstimateHeader(new Estimate('1213','est'));
    // expect(component.estimateName ).toEqual("en.estimates.estimate.manageTotalsPage  .estimateHeaderTitle");
  });
  it('should enable gainsight tracking when logging is enabled', () => {
    let authFacade = TestBed.inject(AuthFacade);
    spyOnProperty(authFacade, 'isLogRocketEnabled$').and.returnValue(of(true));
    const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
    aptrinsicService.initializeGainsight = jasmine.createSpy('initializeGainsight');

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(aptrinsicService.initializeGainsight).toHaveBeenCalled();
  });

  it('should disable gainsight tracking when logging is disabled', () => {
    const mepAuthenticateFacade = TestBed.inject(AuthFacade);
    spyOnProperty(mepAuthenticateFacade, 'isLogRocketEnabled$').and.returnValue(of(false));

    const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
    aptrinsicService.initializeGainsight = jasmine.createSpy('initializeGainsight');

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(aptrinsicService.initializeGainsight).not.toHaveBeenCalled();
  });

});
*/