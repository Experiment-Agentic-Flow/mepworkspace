import { HttpClientModule } from '@angular/common/http';
import { Component, Input, Directive } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Routes, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { FlexLayoutModule } from '@angular/flex-layout';
import { ApplicationSettingsConfig, ApplicationSettingsFacade, ApplicationSettingsConfigService } from '@hcworkspace/application-settings';
import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { CustomerFacade } from '@hcworkspace/hcui/mep-license/data-access';
import { LoggerConfigService } from '@hcworkspace/logger';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { DataPersistence } from '@nrwl/angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of, EMPTY } from 'rxjs';
import { NavigationService } from '../services/navigation.service';
import * as specLocalization from 'devextreme/localization';

import { NewLayoutComponent } from './new-layout.component';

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
class CheatSheetStubComponent {}

@Component({ template: '' })
class StubComponent { }

@Component({ selector: 'mep-top-navigation', template: '' })
class TopNavigationStubComponent { }

@Component({ selector: 'mep-left-navigation', template: '' })
class LeftNavigationStubComponent {}

describe('NewLayoutComponent', () => {
  let subject: NewLayoutComponent;
  let fixture: ComponentFixture<NewLayoutComponent>;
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

    const aptrinsicServiceStub = {
      initializeGainsight() {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HttpClientModule,
        FeatureToggleModule,
        FlexLayoutModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        NewLayoutComponent,
        TopNavigationStubComponent,
        LeftNavigationStubComponent,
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
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LoggerConfigService, useValue: {} },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const linkElement = document.createElement('link');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(linkElement);
  });

  it('should create the app', () => {
    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set locale according to the current region', () => {
      const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      spyOnProperty(appSettingsFacade, 'companySettings$').and.returnValue(of(<any>{ region: 'UK' }));

      const translocoLocale: TranslocoLocaleService = TestBed.inject(TranslocoLocaleService);
      const localeSpy = spyOn(translocoLocale, 'setLocale');

      fixture = TestBed.createComponent(NewLayoutComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(localeSpy).toHaveBeenCalledWith('en-GB');
    });

    it('should set locale to en-US when region is undefined', () => {
      const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      spyOnProperty(appSettingsFacade, 'companySettings$').and.returnValue(
        of(<any>{ region: undefined, industry: '' })
      );

      const translocoLocale: TranslocoLocaleService = TestBed.inject(TranslocoLocaleService);
      const localeSpy = spyOn(translocoLocale, 'setLocale');

      fixture = TestBed.createComponent(NewLayoutComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(localeSpy).toHaveBeenCalledWith('en-US');
    });
  });

  it('should hide gainsight, and settings cog and call setGenericPage when route url is /region', async done => {
    const router: Router = TestBed.inject(Router);

    router.navigate(['/region']).then(() => {
      expect(subject.isSettingsCogHidden).toBe(true);
      expect(subject.isGainsightIconHidden).toBe(true);
      done();
    });
  });

  it('should hide gainsight, and settings cog and call setGenericPage when route url is /eula', async done => {
    const router: Router = TestBed.inject(Router);

    router.navigate(['/eula']).then(() => {
      expect(subject.isSettingsCogHidden).toBe(true);
      expect(subject.isGainsightIconHidden).toBe(true);
      done();
    });
  });

  it('should hide gainsight, and settings cog and call setGenericPage when route url is /customers', async done => {
    const router: Router = TestBed.inject(Router);

    router.navigate(['/customers']).then(() => {
      expect(subject.isSettingsCogHidden).toBe(true);
      expect(subject.isGainsightIconHidden).toBe(true);
      done();
    });
  });

  it('should show gainsight, and settings cog and call setFavicon when route url is not /region, /eula or /customers', async done => {
    const router: Router = TestBed.inject(Router);
    const product = 'TRUEST';

    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(subject.isSettingsCogHidden).toBe(false);
      expect(subject.isGainsightIconHidden).toBe(false);
      done();
    });
  });

  it('should check loadDxMessage', () => {
    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const loadMessagesSpyOn = spyOn(specLocalization, 'loadMessages');
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    const todaySpyOn = spyOn(translation, 'translate').withArgs('calendar.today');
    todaySpyOn.and.returnValue('today');

    subject.loadDxMessages();
    const result = {};
    result[translation.getActiveLang()] = { 'dxCalendar-todayButtonText': 'today' };
    expect(loadMessagesSpyOn).toHaveBeenCalledWith(result);

    const activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('de');
    subject.loadDxMessages();
    expect(loadMessagesSpyOn).toHaveBeenCalledWith({ de: { 'dxCalendar-todayButtonText': 'today' } });

    activeLangSpyOn.and.returnValue(' ');
    subject.loadDxMessages();
    expect(loadMessagesSpyOn).toHaveBeenCalledWith({ 'en-US': { 'dxCalendar-todayButtonText': 'today' } });
  });

  it('should enable gainsight tracking when logging is enabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    spyOnProperty(mepAuthenticateFacade, 'isLogRocketEnabled$').and.returnValue(of(true));

    const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
    aptrinsicService.initializeGainsight = jasmine.createSpy('initializeGainsight');

    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(aptrinsicService.initializeGainsight).toHaveBeenCalled();
  });

  it('should disable gainsight tracking when logging is disabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    spyOnProperty(mepAuthenticateFacade, 'isLogRocketEnabled$').and.returnValue(of(false));

    const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
    aptrinsicService.initializeGainsight = jasmine.createSpy('initializeGainsight');

    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(aptrinsicService.initializeGainsight).not.toHaveBeenCalled();
  });
});
