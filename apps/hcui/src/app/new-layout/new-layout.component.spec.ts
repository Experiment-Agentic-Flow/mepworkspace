import { HttpClientModule } from '@angular/common/http';
import { Component, Input, Directive } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { FlexLayoutModule } from '@angular/flex-layout';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsFacade,
  ApplicationSettingsConfigService,
} from '@hcworkspace/application-settings';
import { LocalesRecord, MenuType, TopBarElements } from '@hcworkspace/data-models/estimate-models';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { LoggerConfigService } from '@hcworkspace/logger';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { DataPersistence } from '@nrwl/angular';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of, EMPTY } from 'rxjs';
import * as specLocalization from 'devextreme/localization';

import { NewLayoutComponent } from './new-layout.component';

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
class StubComponent {}

@Component({ selector: 'mep-top-navigation', template: '' })
class TopNavigationStubComponent {}

@Component({ selector: 'mep-left-navigation', template: '' })
class LeftNavigationStubComponent {}

describe('NewLayoutComponent', () => {
  let subject: NewLayoutComponent;
  let fixture: ComponentFixture<NewLayoutComponent>;
  let routes: Routes;
  const routesWithoutSidebar = ['/customers', '/eula/download', '/eula', '/region', '/companysettings', '/apiError'];
  const routesWithMarginTop = ['/drawings', '/systems']
  const appSettingsConfig: ApplicationSettingsConfig = <any>{
    applicationSettingsURI: 'https://applicationsettingsTest',
    regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
  };

  beforeEach(() => {
    routes = [
      { path: 'takeoff', component: StubComponent },
      { path: 'ticksheet', component: StubComponent },
      {
        path: 'eula',
        component: StubComponent,
        data: {
          topBarElements: <TopBarElements>{
            isGainsightIconHidden: true,
            isSettingsCogHidden: true,
            isMenuIconAndEstimateNameHidden: true,
          },
        },
      },
      { path: 'region', component: StubComponent },
      { path: 'customers', component: StubComponent },
      { path: 'estimate-takeoff', component: StubComponent, data: { menuType: MenuType.Estimates } },
      {
        path: 'eula/download',
        component: StubComponent,
        data: {
          topBarElements: <TopBarElements>{
            isGainsightIconHidden: false,
            isSettingsCogHidden: false,
            isMenuIconAndEstimateNameHidden: true,
          },
        },
      },
      { path: 'systems', component: StubComponent },
      { path: 'drawings', component: StubComponent },
      { path: 'companysettings', component: StubComponent },
      { path: 'apiError', component: StubComponent },
    ];

    const storeStub = {
      select: () => of(),
      dispatch: () => {},
      pipe: () => of(),
    };

    const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
      get sessionToken$() {
        return of('token123');
      },
      get isLogRocketEnabled$() {
        return EMPTY;
      },
    };

    const appSettingsFacadeStub = {
      region$: EMPTY,
      get companySettings$() {
        return of(<any>{ region: null });
      },
    };

    const aptrinsicServiceStub = {
      initializeGainsight() {},
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HttpClientModule,
        FeatureToggleModule,
        FlexLayoutModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
      ],
      declarations: [
        NewLayoutComponent,
        TopNavigationStubComponent,
        LeftNavigationStubComponent,
        BusyStubDirective,
        SettingsMenuStubComponent,
        CheatSheetStubComponent,
        StubComponent,
      ],
      providers: [
        DataPersistence,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: LoggerConfigService, useValue: {} },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
      ],
    }).compileComponents();
  });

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

  routesWithoutSidebar.forEach((route) => {
    it(`should set isSidebarShown to false when route is ${route}`, async (done) => {
      const router: Router = TestBed.inject(Router);
      fixture = TestBed.createComponent(NewLayoutComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate([route]).then(() => {
        expect(subject.isSidebarShown).toEqual(false);
        done();
      });
    });
  });

  it(`should set isSidebarShown to true if the sidebar should be shown on current route`, async (done) => {
    const router: Router = TestBed.inject(Router);
    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/takeoff']).then(() => {
      expect(subject.isSidebarShown).toEqual(true);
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

  it('should toggle the isSidebarExpanded values and the sidebarWidth when hamburgerClickEventHandler occurs', () => {
    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    // default values
    expect(subject.sidebarWidth).toEqual('229px');
    expect(subject.isSidebarExpanded).toEqual(true);

    // clicked on the button to collapse
    subject.hamburgerClickEventHandler();

    expect(subject.sidebarWidth).toEqual('56px');
    expect(subject.isSidebarExpanded).toEqual(false);
    // clicked on the button to expand
    subject.hamburgerClickEventHandler();
    expect(subject.sidebarWidth).toEqual('229px');
    expect(subject.isSidebarExpanded).toEqual(true);
  });

  it('should set menuType Estimates when route url is /estimates', async (done) => {
    const router: Router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(NewLayoutComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/estimate-takeoff']).then(() => {
      expect(subject.menuType).toBe(MenuType.Estimates);
      done();
    });
  });

  it('should set the specific topBarElements of the /eula/download route', async (done) => {
    const router: Router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(NewLayoutComponent);
    const subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/eula/download']).then(() => {
      expect(subject.topBarElements).toEqual({
        isGainsightIconHidden: false,
        isSettingsCogHidden: false,
        isMenuIconAndEstimateNameHidden: true,
      });
      done();
    });
  });

  it('should set topBarElements and menuType to undefined when the route does not have data', async (done) => {
    const router: Router = TestBed.inject(Router);
    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/ticksheet']).then(() => {
      expect(subject.topBarElements).toBeUndefined();
      expect(subject.menuType).toBeUndefined();
      done();
    });
  });

  routesWithMarginTop.forEach((route) => {
    it(`should set isMarginTopShown to true when route is ${route}`, async (done) => {
      const router: Router = TestBed.inject(Router);
      fixture = TestBed.createComponent(NewLayoutComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate([route]).then(() => {
        expect(subject.isMarginTopShown).toEqual(true);
        done();
      });
    });
  });

  it(`should set isMarginTopShown to false if there is no margin top on the page`, async (done) => {
    const router: Router = TestBed.inject(Router);
    fixture = TestBed.createComponent(NewLayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    router.navigate(['/customers']).then(() => {
      expect(subject.isMarginTopShown).toEqual(false);
      done();
    });
  });
});
