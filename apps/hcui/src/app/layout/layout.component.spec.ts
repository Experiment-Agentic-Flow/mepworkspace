import { HttpClientModule } from '@angular/common/http';
import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, Router, Routes } from '@angular/router';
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
import { LayoutComponent } from './layout.component';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockComponent } from 'ng-mocks';
import { By } from '@angular/platform-browser';

@Component({ selector: 'mep-user-settings-menu', template: '' })
class SettingsMenuStubComponent {
  @Input() isGainsightIconHidden;
  @Input() isSettingsCogHidden;
}

@Component({ selector: 'hotkeys-cheatsheet', template: '' })
class CheatSheetStubComponent {}

@Component({ template: '' })
class StubComponent {}

@Component({ selector: 'mep-top-navigation', template: '' })
class TopNavigationStubComponent {
  @Input() topBarElements: TopBarElements;
  @Input() title: string;
}

@Component({ selector: 'mep-left-navigation', template: '' })
class LeftNavigationStubComponent {}

const routesWithoutSidebar = ['/customers', '/eula/download', '/eula', '/settings', '/apiError'];

describe('LayoutComponent', () => {
  let subject: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;
  let routes: Routes;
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
      { path: 'settings', component: StubComponent },
      { path: 'drawings', component: StubComponent },
      { path: 'companysettings', component: StubComponent },
      { path: 'apiError', component: StubComponent },
    ];

    const licenseFacadeStub = {
      featureProjects$: EMPTY,
      get flagsLoaded$() {
        return EMPTY;
      },
    };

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

    const estimatesFacadeStub: EstimatesFacade = <any>{
      get selectedEstimate$() {
        return of(<any>{ name: 'test' });
      },
    };

    const projectsFacadeStub: ProjectsFacade = <any>{
      get selectedProject$() {
        return of(<any>{ name: 'test project' });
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

    const activatedRouteStub: ActivatedRoute = <any>{
      firstChild: {
        firstChild: {
          snapshot: {
            data: {
              get topBarElements() {
                return {
                  isGainsightIconHidden: false,
                  isSettingsCogHidden: false,
                  isMenuIconAndEstimateNameHidden: true,
                };
              },
              get menuType() {
                return MenuType.Home;
              },
            },
          },
        },
      },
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
        LayoutComponent,
        TopNavigationStubComponent,
        LeftNavigationStubComponent,
        MockComponent(SpinnerDirective),
        SettingsMenuStubComponent,
        CheatSheetStubComponent,
        StubComponent,
      ],
      providers: [
        DataPersistence,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: LoggerConfigService, useValue: {} },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const linkElement = document.createElement('link');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(linkElement);
  });

  it('should create the app', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set locale according to the current region', () => {
      const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      spyOnProperty(appSettingsFacade, 'companySettings$').and.returnValue(of(<any>{ region: 'UK' }));

      const translocoLocale: TranslocoLocaleService = TestBed.inject(TranslocoLocaleService);
      const localeSpy = spyOn(translocoLocale, 'setLocale');

      fixture = TestBed.createComponent(LayoutComponent);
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

      fixture = TestBed.createComponent(LayoutComponent);
      subject = fixture.componentInstance;
      fixture.detectChanges();

      expect(localeSpy).toHaveBeenCalledWith('en-US');
    });

    it('should set the body height to 100%', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate(['/takeoff']);
      tick();
      expect(component.isSidebarShown).toEqual(true);
      expect(document.body.style.height).toEqual('100%');
    }));

    it('should set topBarElements and menuType for specific route', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      spyOnProperty(activatedRoute.firstChild.firstChild.snapshot.data, 'topBarElements').and.returnValue({
        isGainsightIconHidden: true,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
      });
      spyOnProperty(activatedRoute.firstChild.firstChild.snapshot.data, 'menuType').and.returnValue(MenuType.Home);
      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate(['/eula']);
      tick();
      expect(component.topBarElements).toEqual(<TopBarElements>{
        isGainsightIconHidden: true,
        isSettingsCogHidden: true,
        isMenuIconAndEstimateNameHidden: true,
      });
      expect(component.currentMenuType).toEqual(MenuType.Home);
    }));

    it('should set topBarElements and menuType to undefined if the route has no data', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild.firstChild.snapshot.data = undefined;

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate(['/drawings']);
      tick();
      expect(component.topBarElements).toBeUndefined();
      expect(component.currentMenuType).toBeUndefined();
    }));

    it('should set topBarElements and menuType to undefined if the activatedRoute has no child', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild = undefined;

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate(['/drawings']);
      tick();
      expect(component.topBarElements).toBeUndefined();
      expect(component.currentMenuType).toBeUndefined();
    }));
  });

  it('should check loadDxMessage', () => {
    fixture = TestBed.createComponent(LayoutComponent);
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

    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(aptrinsicService.initializeGainsight).toHaveBeenCalled();
  });

  it('should disable gainsight tracking when logging is disabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    spyOnProperty(mepAuthenticateFacade, 'isLogRocketEnabled$').and.returnValue(of(false));

    const aptrinsicService = TestBed.inject(AptrinsicService) as AptrinsicService;
    aptrinsicService.initializeGainsight = jasmine.createSpy('initializeGainsight');

    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(aptrinsicService.initializeGainsight).not.toHaveBeenCalled();
  });

  it('should toggle the isSidebarExpanded values and the sidebarWidth when hamburgerClickEventHandler occurs', () => {
    fixture = TestBed.createComponent(LayoutComponent);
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

  it('should set the title to estimate name when menuType is Estimates', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.currentMenuType = MenuType.Estimates;
    subject.menuType$.next(MenuType.Estimates);
    expect(subject.title).toEqual('test');
  });

  it('should set the title to empty when menuType is not Estimates', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.currentMenuType = MenuType.Home;
    subject.menuType$.next(MenuType.Home);
    expect(subject.title).toEqual('');
  });

  it('should set the title to project name when menuType is Projects and there is a selected project', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.currentMenuType = MenuType.Projects;
    subject.menuType$.next(MenuType.Projects);
    expect(subject.title).toEqual('test project');
  });

  it('should set the title to empty when menuType is Home and there is a selected project', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    subject.currentMenuType = MenuType.Home;
    subject.menuType$.next(MenuType.Home);
    expect(subject.title).toEqual('');
  });

  it('should call store.dispatch() from renderer.listen()', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');

    window.dispatchEvent(new Event('storage'));

    expect(dispatchSpy).toHaveBeenCalled();
  });

  it('onHomeButtonClicked() should navigate to /projects when projects feature flag is true', () => {
    const licenseFacadeStub = TestBed.inject(LicenseFacade);
    licenseFacadeStub.featureProjects$ = of(true);

    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    subject.onHomeButtonClicked();

    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('onHomeButtonClicked() should navigate to /estimates when projects feature flag is false', () => {
    const licenseFacadeStub = TestBed.inject(LicenseFacade);
    licenseFacadeStub.featureProjects$ = of(false);

    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    subject.onHomeButtonClicked();

    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });

  describe('busy spinner', () => {
    it('should show a large spinner when showBusy$ is true', () => {
      subject.showBusy$ = of(true);
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeTruthy();
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });

    it('should not show a spinner when when showBusy$ is false', () => {
      subject.showBusy$ = of(false);
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeFalsy();
    });
  });

  routesWithoutSidebar.forEach((route) => {
    it(`should set isSidebarShown to false when route is ${route}`, fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'flagsLoaded$').and.returnValue(of(true));
      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate([route]);
      tick();
      expect(component.isSidebarShown).toEqual(false);
    }));
  });
});
