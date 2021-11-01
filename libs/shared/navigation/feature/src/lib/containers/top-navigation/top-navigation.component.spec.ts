import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router, Routes } from '@angular/router';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockProvider } from 'ng-mocks';
import { NAVIGATION_STATE_SERVICE, UserSettingsMenuComponent } from '@hcworkspace/shared/navigation/feature';
import { TopNavigationComponent } from './top-navigation.component';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { TopBarElements } from '@hcworkspace/shared/navigation/model';

@Component({ template: '' })
class StubComponent {}

describe('TopNavigationComponent', () => {
  const navigationFacadeStub = <any>{
    setIsSidebarExpanded() {},
    get menuType$() {
      return of(HcuiMenuType.Estimates);
    },
    get homeRoute$() {
      return of('/estimates');
    },
    get isSidebarExpanded$() {
      return of(true);
    },
    topbarElements$: of({
      isToggleAndTitleHidden: false,
      isApplicationIconInteractive: false,
      isGainsightHidden: false,
      isUserSettingsHidden: false,
    }),
  };
  let routes: Routes;

  beforeEach(() => {
    routes = [
      {
        path: 'custom_topbar',
        component: StubComponent,
      },
      { path: 'default_topbar', component: StubComponent },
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
      imports: [TranslocoTestingModule, RouterTestingModule.withRoutes(routes)],
      declarations: [
        TopNavigationComponent,
        MockComponent(DxTooltipComponent),
        MockComponent(UserSettingsMenuComponent),
        StubComponent,
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: NAVIGATION_STATE_SERVICE,
          useFactory: () =>
            MockProvider(NAVIGATION_STATE_SERVICE, {
              getHeaderIcon: () => 'test',
              menuOptions$: of({
                menuTop: [],
                menuBottom: [],
              }),
            }),
        },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
      ],
    }).compileComponents();
  });

  it('should create the TopNavigationComponent', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });
  describe('ngOnDestroy', () => {
    it('should be call unsubscribe when ngOnDestroy is called', () => {
      const fixture = TestBed.createComponent(TopNavigationComponent);
      const component = fixture.componentInstance;

      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  it('should call router.navigate when call goToHome', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    subject.userHome = 'userHome';
    subject.goToHome();
    expect(routerSpy).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith([subject.userHome]);
  });

  it('should set IsSidebarExpanded when toggleSidebar is called', () => {
    const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
    const setIsSidebarExpandedSpy = spyOn(navigationFacade, 'setIsSidebarExpanded');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');

    component.isSidebarExpanded = false;
    fixture.detectChanges();

    component.toggleSidebar();

    expect(setIsSidebarExpandedSpy).toHaveBeenCalledWith(!component.isSidebarExpanded);
  });

  it('should set header icon', () => {
    const fixture = TestBed.createComponent(TopNavigationComponent);
    const component = fixture.componentInstance;
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');
    component.ngOnInit();
    fixture.detectChanges();
    expect(stateService.getHeaderIcon).toHaveBeenCalled();
  });

  it('should set currentTopBarElements to default value if topBarElements$ is undefined', () => {
    const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.topbarElements$ = of(null);
    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    subject.ngOnInit();

    expect(subject.currentTopBarElements).toEqual({
      isToggleAndTitleHidden: false,
      isApplicationIconInteractive: true,
      isGainsightHidden: false,
      isUserSettingsHidden: false,
    });
  });

  it('should set currentTopBarElements to topbarElements$ value if this has value', () => {
    const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.topbarElements$ = of({
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: true,
    });

    const stateService = TestBed.inject(NAVIGATION_STATE_SERVICE);
    stateService.getHeaderIcon = jasmine.createSpy('getHeaderIcon', () => 'test');

    const fixture = TestBed.createComponent(TopNavigationComponent);
    const subject = fixture.componentInstance;
    subject.ngOnInit();

    expect(subject.currentTopBarElements).toEqual({
      isToggleAndTitleHidden: true,
      isApplicationIconInteractive: true,
      isGainsightHidden: true,
      isUserSettingsHidden: true,
    });
  });
});
