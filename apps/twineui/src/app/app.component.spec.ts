import { TestBed, async, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store, StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { TwineLocComponent } from './TwineLocComponent';
import { SnackbarComponent } from 'libs/twine-libraries/src/lib/common/snackbar/SnackbarComponent';
import 'libs/twine-libraries/src/lib/components/extensions/ArrayExtensions';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { HttpClientModule } from '@angular/common/http';
import { PersistConfigService, AuthFacade } from '@hcworkspace/persist';
import { LoggerConfigService } from '@hcworkspace/logger';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { Key } from '@grapecity/wijmo';
import { FeatureFacade } from '@hcworkspace/twine-persist';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AppconfigFacade, CustomerFacade, TwinePersistConfigService } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';
import { AppBusy } from './+state/app.actions';
import { EffectsModule } from '@ngrx/effects';
import { OrchestrationEffects } from './+state/orchestration.effects';
import { featureReducer, featureInitialState } from '@hcworkspace/twine-persist';
import { StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import * as LogRocket from 'logrocket';
import { reducers, metaReducers, AppState, ClearToken } from './+state/app.reducer';
import { HeaderComponent } from 'libs/twine-libraries/src/lib/common/HeaderComponent';
import { IconButtonComponent } from 'libs/twine-libraries/src/lib/common/buttons/IconButtonComponent';
import { UserAvatarComponent } from 'libs/twine-libraries/src/lib/common/UserAvatarComponent';
import { PrimaryButtonComponent } from 'libs/twine-libraries/src/lib/common/buttons/PrimaryButtonComponent';
import { Storage } from './+state/app.reducer';
import { SpinnerComponent } from 'libs/twine-libraries/src/lib/common/spinner/spinner.component';
import { MepAuthConfigService } from 'libs/mepauthenticate/src/lib/config/MepAuthConfigService';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { TeklaLicenseApi } from '@hcworkspace/teklalicense';

interface TestSchema {
  app: AppState;
}

const featureToggleData: any = {
  Twine_Estimate: true,
  Twine_CostLib: true
};

const menuItems: any = [];
const featureMenuItems: any = [
  {
    text: 'en.libraries.costLibraries.title',
    link: '/libraries',
    icon: 'monetization_on',
    selected: false,
    featureName: 'Twine_CostLib',
    id: 'left-nav-menu-item-cost-library'
  },
  {
    text: 'en.estimates.title',
    link: '/estimates',
    icon: 'folder_project',
    selected: false,
    featureName: 'Twine_Estimate',
    id: 'left-nav-menu-item-estimate'
  }
];
const featureFacadeStub = {
  get featureFlagData$() {
    return of(featureToggleData);
  },
  get featureFlagsAcquired$() {
    return of();
  }
};

const appConfigFacadeStub = {
  get navMenuExpand$() {
    return of();
  },

  setNavMenuExpand() {
    return of();
  }
};

const appSettingsFacade = <any>{
  loadUserAppSettings: () => {}
};

const customerFacadeStub = {
  get loaded$() {
    return of();
  },
  get error$() {
    return of();
  }
};

const teklaLicenseAPIStub = {
  get validAuthentication$(){
    return of();
  }
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'dx-popover', template: '' })
class DxPopoverStubComponent {
  @Input() visible;
  @Input() closeOnOutsideClick;
}

// tslint:disable-next-line:component-selector
@Component({ selector: 'mep-active-user', template: '' })
class MepActiveUserStubComponent {}

// tslint:disable-next-line:component-selector
@Component({ selector: 'mep-parentnav', template: '' })
class MepParentNavStubComponent {
  @Input() menuData;
}

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

// tslint:disable-next-line:directive-selector
@Directive({ selector: '[dxTemplateOf]' })
class DxTemplateStubDirective {
  @Input() dxTemplateOf;
}

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let startNewSessionSpy;
  let store: Store<TestSchema>;

  beforeEach(async(() => {
    const authFacadeStub: AuthFacade = <any>{
      get sessionToken$() {
        return of({ accessToken: 'token123', name: 'twine', email: 'twine' });
      },
      get isLogRocketEnabled$() {
        return of(false);
      },
      get sessionAcquired$() {
        return of();
      }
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
        EffectsModule.forRoot([OrchestrationEffects]),
        StoreModule.forFeature('feature', featureReducer, { initialState: featureInitialState }),
        StoreRouterConnectingModule.forRoot(),
        StoreDevtoolsModule.instrument()
      ],
      declarations: [
        AppComponent,
        DxPopoverStubComponent,
        MepActiveUserStubComponent,
        MepParentNavStubComponent,
        BusyStubDirective,
        DxTemplateStubDirective,
        TwineLocComponent,
        SnackbarComponent,
        HeaderComponent,
        IconButtonComponent,
        UserAvatarComponent,
        PrimaryButtonComponent,
        SpinnerComponent
      ],
      providers: [
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: PersistConfigService, useValue: {} },
        { provide: TwinePersistConfigService, useValue: { logRocketProjectId: '4ozw0m/twine-localhost' } },
        { provide: MepAuthConfigService, useValue: {} },
        { provide: LoggerConfigService, useValue: {} },
        { provide: FeatureFacade, useFactory: () => featureFacadeStub },
        { provide: AppconfigFacade, useFactory: () => appConfigFacadeStub },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacade },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: TeklaLicenseApi, useFactory: () => teklaLicenseAPIStub }
      ]
    }).compileComponents();
    store = TestBed.get(Store);
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    component.menuWidths = ['256px', '52px'];
    fixture.detectChanges();
  });

  it('should create the app', async(() => {
    const subject = fixture.debugElement.componentInstance;
    expect(subject).toBeTruthy();
  }));

  it('should expand menu', async(() => {
    component.isMenuExpanded = true;
    component.clickMenuExpandCollapse();

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('navigation menu expand width', async(() => {
    component.isMenuExpanded = true;
    component.navMenuWidth();

    expect(component.menuWidth).toBe('256px');
  }));

  it('navigation menu collapsed width', async(() => {
    component.isMenuExpanded = false;
    component.navMenuWidth();

    expect(component.menuWidth).toBe('52px');
  }));

  it('menu onKey press using enter key', async(() => {
    let menuText = 'en.estimates.title';
    let menuLink = 'estimates';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyMenu({ keyCode: Key.Enter } as KeyboardEvent, menuText, menuLink);
    component.clickMenu(menuText);

    expect(routerSpy).toHaveBeenCalledWith([menuLink]);
  }));

  it('menu onKey press using space key', async(() => {
    let menuText = 'en.libraries.costLibraries.title';
    let menuLink = 'estimates';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyMenu({ keyCode: Key.Space } as KeyboardEvent, menuText, menuLink);
    component.clickMenu(menuText);

    expect(routerSpy).toHaveBeenCalledWith([menuLink]);
  }));

  it('signout application', async(() => {
    let externalRedirect = 'externalRedirect';
    fixture.detectChanges();
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.signOut();

    expect(routerSpy).toHaveBeenCalledWith([externalRedirect, { externalUrl: undefined }]);
  }));

  it('menu onKeyExpandCollapse press using enter key', async(() => {
    component.isMenuExpanded = true;
    component.onKeyExpandCollapse({ keyCode: Key.Enter } as KeyboardEvent);

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('menu onKeyExpandCollapse press using space key', async(() => {
    component.isMenuExpanded = true;
    component.onKeyExpandCollapse({ keyCode: Key.Space } as KeyboardEvent);

    expect(component.isMenuExpanded).toBe(true);
  }));

  it('menu items', async(() => {
    component.loadMenuItems();
    expect(component.menuItems).toEqual(menuItems);
    expect(component.featureMenuItems).toEqual(featureMenuItems);
  }));

  it('should check ngOnInit calls', async(() => {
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
    spyOn(document, 'getElementById')
      .withArgs('apt-widget')
      .and.returnValue(divElement);
    const persisConfigSpy = TestBed.get(TwinePersistConfigService);
    persisConfigSpy.showAptrinsic = true;

    let featureFacade = TestBed.get(FeatureFacade);
    let featureFlagsAcquired = spyOnProperty(featureFacade, 'featureFlagsAcquired$', 'get');
    let featureFlagData = spyOnProperty(featureFacade, 'featureFlagData$', 'get');
    let licenseApi= TestBed.get(TeklaLicenseApi);
    let validAuthentication = spyOnProperty(licenseApi, 'validAuthentication$', 'get');
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');

    validAuthentication.and.returnValue(of(true));
    featureFlagsAcquired.and.returnValue(of(true));
    featureFlagData.and.returnValue(of(featureToggleData));

    component.ngOnInit();
    expect(component.isMenuExpanded).toBe(true);
    expect(divElementRemoveSpyOn).not.toHaveBeenCalled();

    let featureToggleFlags = {
      Twine_Estimate: false,
      Twine_CostLib: true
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
      Twine_CostLib: false
    };

    validAuthentication.and.returnValue(of(true));
    featureFlagsAcquired.and.returnValue(of(true));
    featureFlagData.and.returnValue(of(featureToggleFlags));
    component.ngOnInit();
    expect(routerSpy).toHaveBeenCalled();

    featureToggleFlags = {
      Twine_Estimate: false,
      Twine_CostLib: false
    };

    validAuthentication.and.returnValue(of(true));
    featureFlagsAcquired.and.returnValue(of(true));
    featureFlagData.and.returnValue(of(featureToggleFlags));
    component.ngOnInit();
    expect(routerSpy).toHaveBeenCalled();
  }));

  it('set active language', async(() => {
    const translocoService = TestBed.get(TranslocoService);
    const translationSpy = spyOn(translocoService, 'setActiveLang');

    let lang = 'en-US';
    component.setLanguage(lang);

    expect(translationSpy).toHaveBeenCalledTimes(1);
  }));

  it('should not click menu with invalid key()', async(() => {
    let menuText = 'en.estimates.title';
    let menuLink = 'estimates';
    const clickMenuNavSpy = spyOn(component, 'clickMenu');
    const clickMenuExpandCollapseSpy = spyOn(component, 'clickMenuExpandCollapse');

    component.onKeyMenu({ keyCode: Key.Up } as KeyboardEvent, menuText, menuLink);
    component.onKeyExpandCollapse({ keyCode: Key.Down } as KeyboardEvent);

    expect(clickMenuNavSpy).not.toHaveBeenCalled();
    expect(clickMenuExpandCollapseSpy).not.toHaveBeenCalled();
  }));

  it('should use LogRocket without logRocketProjectId', async(() => {
    let authFacade = TestBed.get(AuthFacade);
    spyOnProperty(authFacade, 'isLogRocketEnabled$', 'get').and.returnValue(of(true));
    const divElement = document.createElement('div');
    const divElementRemoveSpyOn = spyOn(divElement, 'remove');
    spyOn(document, 'getElementById')
      .withArgs('apt-widget')
      .and.returnValue(divElement);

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
      email: 'twine'
    });
  }));
});
