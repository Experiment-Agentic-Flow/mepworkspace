import { MepAuthConfigService } from 'libs/mepauthenticate/src/lib/config/MepAuthConfigService';
import { NavigationService } from './services/navigation.service';
import { TestBed, async, ComponentFixture } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Component, Input, Directive } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { of, EMPTY } from 'rxjs';
import { Router, Routes } from '@angular/router';
import { LoggerConfigService } from '@hcworkspace/logger';
import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';
import { DataPersistence } from '@nrwl/angular';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { HttpClientModule } from '@angular/common/http';
import { ProductSetupService } from './services/product-setup.service';
import * as specLocalization from 'devextreme/localization';
import { ApplicationSettingsFacade, ApplicationSettingsConfig, ApplicationSettingsConfigService } from '@hcworkspace/application-settings';
import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { AptrinsicService } from '@hcworkspace/gainsight';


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

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

@Component({ selector: 'hotkeys-cheatsheet', template: '' })
class CheatSheetStubComponent { }

@Component({ template: '' })
class StubComponent { }

describe('AppComponent', () => {
  let subject: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let routes: Routes;

  const appSettingsConfig: ApplicationSettingsConfig = {
    companySettingsURI: 'https://companyserviceTest',
    applicationSettingsURI: 'https://applicationsettingsTest',
    regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' }
  };

  beforeEach(async(() => {
    routes = [
      { path: 'takeoff', component: StubComponent },
      { path: 'ticksheet', component: StubComponent },
      { path: 'eula', component: StubComponent },
      { path: 'region', component: StubComponent },
      { path: 'customers', component: StubComponent }
    ];

    const storeStub = {
      select: () => of(),
      dispatch: () => { },
      pipe: () => of()
    };
    const navigationServiceStub: NavigationService = <any>{
      get menuItems$() {
        return;
      }
    };
    const authFacadeStub: AuthFacade = <any>{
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
      },
      saveCompanySettings(companySettings: any){}

    };
    const productSetupStub: ProductSetupService = <any>{
      setFavicon() { },
      getHeaderIcon() { },
      setGenericPage() { },
      getProduct() { }
    };

    const aptrinsicServiceStub = {
      initializeGainsight() {}
    }

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HttpClientModule,
        FeatureToggleModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        AppComponent,
        MepParentNavStubComponent,
        BusyStubDirective,
        SettingsMenuStubComponent,
        CheatSheetStubComponent,
        StubComponent
      ],
      providers: [
        DataPersistence,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: NavigationService, useFactory: () => navigationServiceStub },
        { provide: AuthFacade, useFactory: () => authFacadeStub },
        { provide: MepAuthConfigService, useValue: {} },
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
    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const linkElement = document.createElement('link');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(linkElement);
  });

  it('should create the app', () => {
    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  describe('Constructor', () => {

    it('should call saveCompanySettings and set the industry to "Mechanical" if one is not set and the region is already set', () => {
      // tslint:disable-next-line: no-shadowed-variable
      const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
      spyOnProperty(applicationSettingsFacade, 'companySettings$').and.returnValue(of(<any>{ region: 'UK', industry: '' }));
      const saveCompanySettingsSpy = spyOn(applicationSettingsFacade, 'saveCompanySettings');
      
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();
  

      expect(saveCompanySettingsSpy).toHaveBeenCalledWith(<any>{ region: 'UK', industry: 'Mechanical' });
          
    });

    it('should not call saveCompanySettings and not set the industry to "Mechanical" if the industry and region have already been set', () => {
      // tslint:disable-next-line: no-shadowed-variable
      const applicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
      spyOnProperty(applicationSettingsFacade, 'companySettings$').and.returnValue(of(<any>{ region: 'UK', industry: 'Electrical' }));
      const saveCompanySettingsSpy = spyOn(applicationSettingsFacade, 'saveCompanySettings');
      
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();
  
      expect(saveCompanySettingsSpy).not.toHaveBeenCalled();
          
    });

    it('should set locale according to the current region', () => {
      const appSettingsFacade: ApplicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
      appSettingsFacade.region$ = of('US');
  
      const translocoLocale: TranslocoLocaleService = TestBed.get(TranslocoLocaleService);
      const localeSpy = spyOn(translocoLocale, 'setLocale');
  
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();
  
      expect(localeSpy).toHaveBeenCalledWith('en-US');
    });
  
    it('should set locale to en-US when region is undefined', () => {
      const appSettingsFacade: ApplicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);
      spyOnProperty(appSettingsFacade, 'companySettings$').and.returnValue(of(<any>{ region: undefined, industry: '' }));
     
      const translocoLocale: TranslocoLocaleService = TestBed.get(TranslocoLocaleService);
      const localeSpy = spyOn(translocoLocale, 'setLocale');
  
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();
  
      expect(localeSpy).toHaveBeenCalledWith('en-US');
    });
});

  it('should set isMenuHidden false when route url is /takeoff', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/takeoff']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(false);
      done();
    });
  });

  it('should set isMenuHidden false when route url is /ticksheet', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/ticksheet']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(false);
      done();
    });
  });

  it('should set isMenuHidden true when route url is not /ticksheet or /takeoff', async done => {
    const router: Router = TestBed.get(Router);

    router.navigate(['/region']).then(() => {
      fixture = TestBed.createComponent(AppComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(subject.isMenuHidden).toBe(true);
      done();
    });
  });

  it('should hide logo, gainsight, and settings cog and call setGenericPage when route url is /region', async done => {
    const router: Router = TestBed.get(Router);
    const productSetupService: ProductSetupService = TestBed.get(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'setGenericPage');

    router.navigate(['/region']).then(() => {
      expect(subject.isLogoHidden).toBe(true);
      expect(subject.isSettingsCogHidden).toBe(true);
      expect(subject.isGainsightIconHidden).toBe(true);
      expect(productSetupServiceSpy).toHaveBeenCalledTimes(1);
      done();
    });
  });

  it('should hide logo, gainsight, and settings cog and call setGenericPage when route url is /eula', async done => {
    const router: Router = TestBed.get(Router);
    const productSetupService: ProductSetupService = TestBed.get(ProductSetupService);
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
    const router: Router = TestBed.get(Router);
    const productSetupService: ProductSetupService = TestBed.get(ProductSetupService);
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
    const router: Router = TestBed.get(Router);
    const productSetupService: ProductSetupService = TestBed.get(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'setFavicon');
    const product = 'TRUEST';
    spyOn(productSetupService, 'getProduct').and.returnValue(product);

    fixture = TestBed.createComponent(AppComponent);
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
    const productSetupService: ProductSetupService = TestBed.get(ProductSetupService);
    const productSetupServiceSpy = spyOn(productSetupService, 'getHeaderIcon');
    const product = 'TRIMMET';
    spyOn(productSetupService, 'getProduct').and.returnValue(product);

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.headerIcon$.subscribe(() => {
      expect(productSetupServiceSpy).toHaveBeenCalledWith(product, subject.isMenuHidden);
    });
  });

  it('should check loadDxMessage', () => {
    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const loadMessagesSpyOn = spyOn(specLocalization, 'loadMessages');
    const translation: TranslocoService = TestBed.get(TranslocoService);
    const todaySpyOn = spyOn(translation, 'translate').withArgs('calendar.today');
    todaySpyOn.and.returnValue('today');

    subject.loadDxMessages();
    const result = {};
    result[translation.getActiveLang()] = { 'dxCalendar-todayButtonText': 'today' };
    expect(loadMessagesSpyOn).toHaveBeenCalledWith(result);

    const activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('de');
    subject.loadDxMessages();
    expect(loadMessagesSpyOn).toHaveBeenCalledWith({ 'de': { 'dxCalendar-todayButtonText': 'today' } });

    activeLangSpyOn.and.returnValue(' ');
    subject.loadDxMessages();
    expect(loadMessagesSpyOn).toHaveBeenCalledWith({ 'en-US': { 'dxCalendar-todayButtonText': 'today' } });
  })

  it('should enable gainsight tracking when logging is enabled', () => {
    const authFacade = TestBed.get(AuthFacade) as AuthFacade;
    spyOnProperty(authFacade, 'isLogRocketEnabled$').and.returnValue(of(true));

    const aptrinsicService = TestBed.get(AptrinsicService) as AptrinsicService;
    aptrinsicService.initializeGainsight = jasmine.createSpy('initializeGainsight');

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(aptrinsicService.initializeGainsight).toHaveBeenCalled();

  });
  
  it('should disable gainsight tracking when logging is disabled', () => {
    const authFacade = TestBed.get(AuthFacade) as AuthFacade;
    spyOnProperty(authFacade, 'isLogRocketEnabled$').and.returnValue(of(false));

    const aptrinsicService = TestBed.get(AptrinsicService) as AptrinsicService;
    aptrinsicService.initializeGainsight = jasmine.createSpy('initializeGainsight');

    fixture = TestBed.createComponent(AppComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(aptrinsicService.initializeGainsight).not.toHaveBeenCalled();
  });
  
});
