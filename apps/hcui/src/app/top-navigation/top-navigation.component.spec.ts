import { HttpClientModule } from '@angular/common/http';
import { Component, Input, Directive } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Routes, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ApplicationSettingsConfig, ApplicationSettingsFacade, ApplicationSettingsConfigService } from '@hcworkspace/application-settings';
import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { CustomerFacade } from '@hcworkspace/hcui/mep-license/data-access';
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
@Component({ selector: 'mep-parentnav', template: '' })
class MepParentNavStubComponent {
  @Input() menuData$;
  @Input() showTopNav;
}

@Component({ selector: 'mep-settings-menu', template: '' })
class SettingsMenuStubComponent {
  @Input() isGainsightIconHidden;
  @Input() isSettingsCogHidden;
}
@Component({ template: '' })
class StubComponent {}

describe('TopNavigationComponent', () => {
  let subject: TopNavigationComponent;
  let fixture: ComponentFixture<TopNavigationComponent>;
  let routes: Routes;

  const appSettingsConfig: ApplicationSettingsConfig = {
    applicationSettingsURI: 'https://applicationsettingsTest',
    regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' }
  };

  beforeEach((() => {
    routes = [
      { path: 'takeoff', component: StubComponent },
      { path: 'ticksheet', component: StubComponent },
      { path: 'eula', component: StubComponent },
      { path: 'region', component: StubComponent },
      { path: 'customers', component: StubComponent },
      { path: 'estimate-takeoff', component: StubComponent }
    ];

    const storeStub = {
      select: () => of(),
      dispatch: () => {},
      pipe: () => of()
    };
    const navigationServiceStub: NavigationService = <any>{
      get menuItems$() {
        return;
      }
    };
    const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
      get sessionToken$() {
        return of('token123');
      },
      get isLogRocketEnabled$() {
        return EMPTY;
      }
    };
    const customerFacadeStub: CustomerFacade = <any>{
      get sku$() {
        return of(null);
      }
    };
    const appSettingsFacadeStub = {
      region$: EMPTY,
      get companySettings$() {
        return of(<any>{ region: null });
      }
    };
    const productSetupStub: ProductSetupService = <any>{
      setFavicon() {},
      getHeaderIcon() {},
      setGenericPage() {},
      getProduct() {}
    };

    const aptrinsicServiceStub = {
      initializeGainsight() {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HttpClientModule,
        CommonModule,
        FeatureToggleModule,
        TranslocoTestingModule
      ],
      declarations: [
        TopNavigationComponent,
        MepParentNavStubComponent,
        SettingsMenuStubComponent,
        StubComponent
      ],
      providers: [
        DataPersistence,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: NavigationService, useFactory: () => navigationServiceStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LoggerConfigService, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ProductSetupService, useFactory: () => productSetupStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub }
      ]
    }).compileComponents();
  }));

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

  it('should set isMenuHidden false when route url is /takeoff', async done => {
    const router: Router = TestBed.inject(Router);

    router.navigate(['/takeoff']).then(() => {
      fixture = TestBed.createComponent(TopNavigationComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(false);
      done();
    });
  });

  it('should set isMenuHidden false when route url is /ticksheet', async done => {
    const router: Router = TestBed.inject(Router);

    router.navigate(['/ticksheet']).then(() => {
      fixture = TestBed.createComponent(TopNavigationComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(false);
      done();
    });
  });

  it('should set isMenuHidden false when route url starts with /estimate-takeoff', async done => {
    const router: Router = TestBed.inject(Router);

    router.navigate(['/estimate-takeoff']).then(() => {
      fixture = TestBed.createComponent(TopNavigationComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(false);
      done();
    });
  });

  [
    '/takeoff',
    '/ticksheet',
    '/estimate-takeoff',
    '/graphical-takeoff'
  ].forEach(route => {
    it(`should set isMenuHidden to false if route url is ${route}`, () => {
      fixture = TestBed.createComponent(TopNavigationComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      subject.onCurrentRouteChanged(route);

      expect(subject.isMenuHidden).toBe(false);
    });
  });

  [
    '/drawings',
    '/picklist',
    '/summary',
    '/closeout',
    '/estimate-setup',
    '/systems',
    '/scheduleitems'
  ].forEach(route => {
    it(`should set isMenuHidden and showTopNav true when route url is ${route}`, () => {
      fixture = TestBed.createComponent(TopNavigationComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      subject.onCurrentRouteChanged(route);

      expect(subject.isMenuHidden).toBe(true);
      expect(subject.showTopNav).toBe(true);
    });
  });

  it('should set clickedInside false when click() is called', () => {
    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    subject.clickedInside = true;

    fixture.detectChanges();
    subject.click({ event: "e" });

    expect(subject.clickedInside).toBeFalsy();
  });

  it('should set clickedInside and popupVisible false when clickout() is called and clickedInside is false', () => {
    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    subject.clickedInside = false;

    fixture.detectChanges();
    subject.click({ event: "e" });

    expect(subject.clickedInside).toBeFalsy();
    expect(subject.showVerticalMenu).toBeFalsy();
  });

  it('should set isMenuHidden true when route url is not /ticksheet or /takeoff', async done => {
    const router: Router = TestBed.inject(Router);

    router.navigate(['/region']).then(() => {
      fixture = TestBed.createComponent(TopNavigationComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(true);
      done();
    });
  });

  it('should hide logo, hide gainsight, and settings cog and call setGenericPage when route url is /region', async done => {
    const router: Router = TestBed.inject(Router);
    const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'setGenericPage');

    router.navigate(['/region']).then(() => {
      expect(subject.isLogoHidden).toBe(true);
      expect(subject.isSettingsCogHidden).toBe(true);
      expect(subject.isGainsightIconHidden).toBe(true);
      expect(productSetupServiceSpy).toHaveBeenCalledTimes(1);
      done();
    });
  });

  it('should hide logo, hide gainsight, and settings cog and call setGenericPage when route url is /eula', async done => {
    const router: Router = TestBed.inject(Router);
    const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'setGenericPage');

    router.navigate(['/eula']).then(() => {
      expect(subject.isLogoHidden).toBe(true);
      expect(subject.isSettingsCogHidden).toBe(true);
      expect(subject.isGainsightIconHidden).toBe(true);
      expect(productSetupServiceSpy).toHaveBeenCalledTimes(1);
      done();
    });
  });

  it('should hide logo, gainsight, and settings cog and call setGenericPage when route url is /customers', async done => {
    const router: Router = TestBed.inject(Router);
    const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'setGenericPage');

    router.navigate(['/customers']).then(() => {
      expect(subject.isLogoHidden).toBe(true);
      expect(subject.isSettingsCogHidden).toBe(true);
      expect(subject.isGainsightIconHidden).toBe(true);
      expect(productSetupServiceSpy).toHaveBeenCalledTimes(1);
      done();
    });
  });

  it('should show logo, gainsight, and settings cog and call setFavicon when route url is not /region, /eula or /customers', async done => {
    const router: Router = TestBed.inject(Router);
    const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'setFavicon');
    const product = 'TRUEST';
    spyOn(productSetupService, 'getProduct').and.returnValue(product);

    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(subject.isLogoHidden).toBe(false);
      expect(subject.isSettingsCogHidden).toBe(false);
      expect(subject.isGainsightIconHidden).toBe(false);
      expect(productSetupServiceSpy).toHaveBeenCalledWith(product);
      done();
    });
  });

  it('should call getHeaderIcon with TRIMMET product and isMenuHidden variables', () => {
    const productSetupService: ProductSetupService = TestBed.inject(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'getHeaderIcon');
    const product = 'TRIMMET';
    spyOn(productSetupService, 'getProduct').and.returnValue(product);

    fixture = TestBed.createComponent(TopNavigationComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.headerIcon$.subscribe(() => {
      expect(productSetupServiceSpy).toHaveBeenCalledWith(product, subject.isMenuHidden);
    });
  });
});
