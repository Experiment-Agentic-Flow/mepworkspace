import { HttpClientModule } from '@angular/common/http';
import { Component, Input } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, Router, Routes } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { FlexLayoutModule } from '@angular/flex-layout';
import { LoggerConfigService } from '@hcworkspace/logger';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { of, EMPTY } from 'rxjs';
import * as specLocalization from 'devextreme/localization';
import { LayoutComponent } from './layout.component';
import { SpinnerDirective } from '@hcworkspace/shared/ui';
import { MockComponent, MockService } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { HcuiMenuType, TopBarElements } from '@hcworkspace/shared/navigation/model';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { Store } from '@ngrx/store';

@Component({ selector: 'mep-user-settings-menu', template: '' })
class SettingsMenuStubComponent {
  @Input() isGainsightIconHidden;
  @Input() isSettingsCogHidden;
}

@Component({ selector: 'hotkeys-cheatsheet', template: '' })
class CheatSheetStubComponent { }

@Component({ template: '' })
class StubComponent { }

@Component({ selector: 'mep-top-navigation', template: '' })
class TopNavigationStubComponent {
  @Input() topBarElements: TopBarElements;
  @Input() title: string;
}

@Component({ selector: 'mep-left-navigation', template: '' })
class LeftNavigationStubComponent { }

fdescribe('LayoutComponent', () => {
  let subject: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;
  let routes: Routes;

  beforeEach(() => {
    routes = [
      {
        path: 'custom_topbar',
        component: StubComponent,
        data: {
          topBarElements: <TopBarElements>{
            isToggleAndTitleHidden: true,
            isApplicationIconInteractive: true,
            isGainsightHidden: true,
            isUserSettingsHidden: true
          },
        },
      },
      { path: 'default_topbar', component: StubComponent },
    ];

    const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
      get sessionToken$() {
        return of('token123');
      },
      get isLogRocketEnabled$() {
        return EMPTY;
      },
    };

    const storeStub = {
      select: () => of(),
      dispatch: () => { },
      pipe: () => of(),
    };

    const aptrinsicServiceStub = {
      initializeGainsight() { },
    };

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
                  isUserSettingsHidden: true
                };
              },
              get menuType() {
                return HcuiMenuType.Home;
              },
              get isSidebarShown() {
                return false;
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store, useFactory: () => storeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        {
          provide: NavigationFacade, useFactory: () => MockService(NavigationFacade, {
            menuType$: EMPTY,
            topbarElements$: EMPTY,
            activeMenu$: EMPTY,
            isSidebarExpanded$: EMPTY,
            isSidebarShown$: EMPTY,
            title$: EMPTY,
            homeRoute$: EMPTY,
            shouldChangeExpanded$: EMPTY
          })
        },
        { provide: LoggerConfigService, useValue: {} },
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
    it('should set topBarElements and menuType to undefined if the route has no data', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild.firstChild.snapshot.data = undefined;

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate(['/default_topbar']);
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

      router.navigate(['/default_topbar']);
      tick();
      expect(component.topBarElements).toBeUndefined();
      expect(component.currentMenuType).toBeUndefined();
    }));

    it('should set topBarElements for specific route', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      const expected: TopBarElements = {
        isToggleAndTitleHidden: true,
        isApplicationIconInteractive: true,
        isGainsightHidden: true,
        isUserSettingsHidden: true
      };

      spyOnProperty(activatedRoute.firstChild.firstChild.snapshot.data, 'topBarElements').and.returnValue(expected);
      navigationFacade.topbarElements$ = of(expected);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate(['/custom_topbar']);
      tick();
      expect(component.topBarElements).toEqual(expected);
    }));

    it('should set menuType for specific route', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);

      spyOnProperty(activatedRoute.firstChild.firstChild.snapshot.data, 'menuType').and.returnValue(HcuiMenuType.Home);
      navigationFacade.menuType$ = of(HcuiMenuType.Home);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate(['/custom_topbar']);
      tick();
      expect(component.currentMenuType).toEqual(HcuiMenuType.Home);
    }));

    it('should set isSidebarShown to true when it is specified in route', fakeAsync(() => {
      const router: Router = TestBed.inject(Router);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);

      spyOnProperty(activatedRoute.firstChild.firstChild.snapshot.data, 'isSidebarShown').and.returnValue(true);
      navigationFacade.isSidebarShown$ = of(true);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      router.navigate(['/custom_topbar']);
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
});
