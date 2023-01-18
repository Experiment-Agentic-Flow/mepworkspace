import { HttpClientModule } from '@angular/common/http';
import { Component, NgZone } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FlexLayoutModule } from '@angular/flex-layout';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { LoggerConfigService } from '@hcworkspace/shared/legacy/logger';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { NAVIGATION_STATE_SERVICE, UserSettingsMenuComponent } from '@hcworkspace/shared/application/navigation/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { HotkeysCheatsheetComponent } from 'angular2-hotkeys';
import { MockComponent, MockDirective, MockProvider, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EMPTY, of } from 'rxjs';
import { LeftNavigationComponent } from './../../components/left-navigation/left-navigation.component';
import { TopNavigationComponent } from './../top-navigation/top-navigation.component';
import { LayoutComponent } from './layout.component';
import { BreadcrumbComponent } from 'libs/shared/user-interface/xng-breadcrumb/src/lib/breadcrumb.component';

@Component({ template: '' })
class StubComponent {}

describe('LayoutComponent', () => {
  let subject: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;

  beforeEach(async () => {
    const routes = [
      {
        path: 'custom_route',
        component: StubComponent,
        data: {
          topBarElements: <TopBarElements>{
            isToggleAndTitleHidden: true,
            isApplicationIconInteractive: true,
            isGainsightHidden: true,
            isUserSettingsHidden: true,
          },
        },
      },
      { path: 'default_route', component: StubComponent },
    ];

    const activatedRouteStub: ActivatedRoute = <any>{
      firstChild: {
        firstChild: {
          snapshot: {
            data: {
              get topBarElements() {
                return <TopBarElements>{
                  isToggleAndTitleHidden: true,
                  isApplicationIconInteractive: true,
                  isGainsightHidden: true,
                  isUserSettingsHidden: true,
                };
              },
              get menuType() {
                return 'Home';
              },
              get isSidebarShown() {
                return false;
              },
            },
          },
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HttpClientModule,
        FeatureToggleModule,
        FlexLayoutModule,
        TranslocoTestingModule,
      ],
      declarations: [
        LayoutComponent,
        MockDirective(SpinnerDirective),
        MockComponent(UserSettingsMenuComponent),
        MockComponent(TopNavigationComponent),
        MockComponent(LeftNavigationComponent),
        MockComponent(HotkeysCheatsheetComponent),
        MockComponent(BreadcrumbComponent),
        StubComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: Store,
          useFactory: () => MockService(Store, { select: () => of(), dispatch: () => {}, pipe: () => of() }),
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              sessionToken$: of(<any>'token123'),
              isLogRocketEnabled$: EMPTY,
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              menuType$: EMPTY,
              topbarElements$: EMPTY,
              activeMenu$: EMPTY,
              isSidebarExpanded$: EMPTY,
              isSidebarShown$: EMPTY,
              title$: EMPTY,
              homeRoute$: EMPTY,
              shouldChangeExpanded$: EMPTY,
              isSidebarShownLoaded$: EMPTY,
            }),
        },
        { provide: LoggerConfigService, useValue: {} },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
        {
          provide: NAVIGATION_STATE_SERVICE,
          useFactory: () =>
            MockProvider(NAVIGATION_STATE_SERVICE, {
              featureDevBreadcrumbs$: EMPTY,
            }),
        },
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
    it('should set activeMenu and isSidebarShown to undefined if the route has no data', fakeAsync(async () => {
      const router: Router = TestBed.inject(Router);
      const ngZone = TestBed.inject(NgZone);

      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild.firstChild.snapshot.data = undefined;

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      await ngZone.run(async () => await router.navigate(['/default_route']));
      tick();
      expect(component.activeMenu).toBeUndefined();
      expect(component.isSidebarShown).toBeFalsy();
    }));

    it('should set activeMenu and isSidebarShown to undefined if the activatedRoute has no child', fakeAsync(async () => {
      const router: Router = TestBed.inject(Router);
      const ngZone = TestBed.inject(NgZone);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild = undefined;

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      await ngZone.run(async () => await router.navigate(['/default_route']));
      tick();
      expect(component.activeMenu).toBeUndefined();
      expect(component.isSidebarShown).toBeFalsy();
    }));

    it('should set isSidebarShown to true when it is specified in route', fakeAsync(async () => {
      const router: Router = TestBed.inject(Router);
      const ngZone = TestBed.inject(NgZone);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);

      spyOnProperty(activatedRoute.firstChild.firstChild.snapshot.data, 'isSidebarShown').and.returnValue(true);
      navigationFacade.isSidebarShown$ = of(true);
      navigationFacade.isSidebarShownLoaded$ = of(true);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      await ngZone.run(async () => await router.navigate(['/custom_route']));
      tick();
      expect(component.isSidebarShown).toBeTruthy();
    }));

    it('should set sidebar width to 229px when it isSidebarExpanded is true', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      navigationFacade.isSidebarExpanded$ = of(true);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isSidebarExpanded).toBeTruthy();
      expect(component.sidebarWidth).toEqual('229px');
    }));

    it('should set sidebar width to 56px when it isSidebarExpanded is false', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      navigationFacade.isSidebarExpanded$ = of(false);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isSidebarExpanded).toBeFalsy();
      expect(component.sidebarWidth).toEqual('56px');
    }));
  });

  it('should check loadDxMessage', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const loadMessagesSpy = (subject.localizationFns.loadMessages = jasmine.createSpy('loadMessages'));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    const todaySpyOn = spyOn(translation, 'translate').withArgs('calendar.today');
    todaySpyOn.and.returnValue('today');

    subject.loadDxMessages();
    const result = {};
    result[translation.getActiveLang()] = { 'dxCalendar-todayButtonText': 'today' };
    expect(loadMessagesSpy).toHaveBeenCalledWith(result);

    const activeLangSpyOn = spyOn(translation, 'getActiveLang');
    activeLangSpyOn.and.returnValue('de');
    subject.loadDxMessages();
    expect(loadMessagesSpy).toHaveBeenCalledWith({ de: { 'dxCalendar-todayButtonText': 'today' } });

    activeLangSpyOn.and.returnValue(' ');
    subject.loadDxMessages();
    expect(loadMessagesSpy).toHaveBeenCalledWith({ 'en-US': { 'dxCalendar-todayButtonText': 'today' } });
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

  it('should show breadcrumbs when featureDevBreadcrumbs$ is true', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.featureDevBreadcrumbs$ = of(true);

    fixture.detectChanges();

    const breadcrumbs = fixture.debugElement.query(By.css('xng-breadcrumb')).nativeElement;

    expect(breadcrumbs).not.toBeNull();
  });

  it('should not show breadcrumbs when featureDevBreadcrumbs$ is false', () => {
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.featureDevBreadcrumbs$ = of(false);

    fixture.detectChanges();

    const breadcrumbs = fixture.debugElement.query(By.css('xng-breadcrumb'));

    expect(breadcrumbs).toBeNull();
  });
});
