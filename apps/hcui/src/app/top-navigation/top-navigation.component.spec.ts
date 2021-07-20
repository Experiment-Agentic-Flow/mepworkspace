import { HttpClientModule } from '@angular/common/http';
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Routes, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsFacade,
  ApplicationSettingsConfigService,
} from '@hcworkspace/application-settings';
import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { LoggerConfigService } from '@hcworkspace/logger';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Store } from '@ngrx/store';
import { DataPersistence } from '@nrwl/angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of, EMPTY } from 'rxjs';
import { AppComponent } from '../app.component';
import { NavigationService } from '../services/navigation.service';
import { ProductSetupService } from '../services/product-setup.service';

import { TopNavigationComponent } from './top-navigation.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
@Component({ selector: 'mep-parentnav', template: '' })
class MepParentNavStubComponent {
  @Input() menuData$;
  @Input() showTopNav;
}

@Component({ selector: 'mep-settings-menu', template: '' })
class SettingsMenuStubComponent {
  @Input() isGainsightIconHidden;
  @Input() isSettingsCogHidden;
  @Input() isUserSettingsHidden;
}
@Component({ template: '' })
class StubComponent {}

describe('TopNavigationComponent', () => {
  let subject: TopNavigationComponent;
  let fixture: ComponentFixture<TopNavigationComponent>;
  let routes: Routes;

  const appSettingsConfig: ApplicationSettingsConfig = <any>{
    applicationSettingsURI: 'https://applicationsettingsTest',
    regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  };

  beforeEach(() => {
    routes = [
      { path: 'takeoff', component: StubComponent },
      { path: 'ticksheet', component: StubComponent },
      { path: 'eula', component: StubComponent },
      { path: 'region', component: StubComponent },
      { path: 'customers', component: StubComponent },
      { path: 'estimate-takeoff', component: StubComponent },
      { path: 'eula/download', component: StubComponent },
      { path: 'companysettings', component: StubComponent },
    ];

    const storeStub = {
      select: () => of(),
      dispatch: () => {},
      pipe: () => of(),
    };
    const navigationServiceStub: NavigationService = <any>{
      get menuItems$() {
        return;
      },
    };
    const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
      get sessionToken$() {
        return of('token123');
      },
      get isLogRocketEnabled$() {
        return EMPTY;
      },
    };
    const customerFacadeStub: CustomerFacade = <any>{
      get sku$() {
        return of(null);
      },
    };

    const estimatesFacadeStub: EstimatesFacade = <any>{
      get selectedEstimate$() {
        return of(<any>{ name: 'test' });
      },
    };

    const appSettingsFacadeStub = {
      region$: EMPTY,
      get companySettings$() {
        return of(<any>{ region: null });
      },
    };
    const productSetupStub: ProductSetupService = <any>{
      setFavicon() {},
      getHeaderIcon() {},
      setGenericPage() {},
      getProduct() {},
    };

    const aptrinsicServiceStub = {
      initializeGainsight() {},
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HttpClientModule,
        CommonModule,
        FeatureToggleModule,
        TranslocoTestingModule,
      ],
      declarations: [TopNavigationComponent, MepParentNavStubComponent, SettingsMenuStubComponent, StubComponent],
      providers: [
        DataPersistence,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: NavigationService, useFactory: () => navigationServiceStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LoggerConfigService, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ProductSetupService, useFactory: () => productSetupStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const linkElement = document.createElement('link');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(linkElement);
  });

  it('should create the TopNavigationComponent', () => {
    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  it('should set currentTopBarElements to default value if topBarElements input value is undefined', () => {
    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.topBarElements = undefined;

    expect(subject.currentTopBarElements).toEqual({
      isGainsightIconHidden: false,
      isMenuIconAndEstimateNameHidden: false,
      isSettingsCogHidden: false,
      isUserSettingsHidden: false,
      isEstimateIconLinkActive: true,
    });
  });

  it('should set currentTopBarElements to topBarElements input value if is not undefined', () => {
    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
    const inputValue = {
      isGainsightIconHidden: true,
      isMenuIconAndEstimateNameHidden: false,
      isSettingsCogHidden: false,
      isUserSettingsHidden: false,
      isEstimateIconLinkActive: true,
    };

    subject.topBarElements = inputValue;

    expect(subject.currentTopBarElements).toEqual(inputValue);
  });

  it('should set header icon based on sku', () => {
    const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'getHeaderIcon');
    const product = 'TRIMMET';
    spyOn(productSetupService, 'getProduct').and.returnValue(product);

    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.headerIcon$.subscribe(() => {
      expect(productSetupServiceSpy).toHaveBeenCalledWith(product, false);
    });
  });

  ['/drawings', '/picklist', '/summary', '/closeout', '/estimate-setup', '/systems', '/scheduleitems'].forEach(
    (route) => {
      it(`should set showTopNav true when route url is ${route}`, () => {
        fixture = TestBed.createComponent(TopNavigationComponent);
        subject = fixture.componentInstance;
        fixture.detectChanges();

        subject.onCurrentRouteChanged(route);

        expect(subject.showTopNav).toBe(true);
      });
    }
  );

  ['/region', '/eula', '/customers'].forEach((route) => {
    it(`should call setGenericPage when route url is ${route}`, async (done) => {
      const router: Router = TestBed.inject(Router);
      const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
      const productSetupServiceSpy = spyOn(productSetupService, 'setGenericPage');

      router.navigate([route]).then(() => {
        expect(productSetupServiceSpy).toHaveBeenCalledTimes(1);
        done();
      });
    });
  });

  it('should call setFavicon when route url is not /region, /eula or /customers', async (done) => {
    const router: Router = TestBed.inject(Router);
    const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'setFavicon');
    const product = 'TRUEST';
    spyOn(productSetupService, 'getProduct').and.returnValue(product);

    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(productSetupServiceSpy).toHaveBeenCalledWith(product);
      done();
    });
  });

  describe('toggleSidebar', () => {
    it('should emit hamburgerButtonIsClicked event when call toggleSidebar', () => {
      fixture = TestBed.createComponent(TopNavigationComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      const hamburgerButtonIsClickedSpy = spyOn(subject.hamburgerButtonIsClicked, 'emit');
      subject.toggleSidebar();

      fixture.detectChanges();

      expect(hamburgerButtonIsClickedSpy).toHaveBeenCalledWith();
    });
  });
});
