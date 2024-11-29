import { HttpClientModule } from '@angular/common/http';
import { Component, NgZone } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { LoggerConfigService } from '@hcworkspace/shared/legacy/logger';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { UserSettingsMenuComponent } from '@hcworkspace/shared/application/navigation/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { HotkeysCheatsheetComponent } from 'angular2-hotkeys';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EMPTY, first, of } from 'rxjs';
import { LeftNavigationComponent } from './../../components/left-navigation/left-navigation.component';
import { TopNavigationComponent } from './../top-navigation/top-navigation.component';
import { LayoutComponent } from './layout.component';
import { BreadcrumbComponent } from '@hcworkspace/shared/user-interface/xng-breadcrumb';
import { act } from '@ngrx/effects';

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

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        HttpClientModule,
        FeatureToggleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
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
        {
          provide: Store,
          useFactory: () => MockService(Store, { select: () => of(), dispatch: () => {}, pipe: () => of() }),
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              sessionToken$: EMPTY,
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
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const linkElement = document.createElement('link');
    document.getElementById = jest.fn().mockReturnValue(linkElement);
  });

  it('should create the app', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    expect(subject).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set activeMenu and isSidebarShown to undefined if the route has no data', () => {
      jest.useFakeTimers();
      const router: Router = TestBed.inject(Router);
      const ngZone = TestBed.inject(NgZone);

      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild.firstChild.snapshot.data = undefined;

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      ngZone.run(() => router.navigate(['/default_route']));
      jest.runAllTimers();

      expect(component.activeMenu).toBeUndefined();
      expect(component.isSidebarShown).toBeFalsy();
    });

    it('should set activeMenu and isSidebarShown to undefined if the activatedRoute has no child', () => {
      jest.useFakeTimers();
      const router: Router = TestBed.inject(Router);
      const ngZone = TestBed.inject(NgZone);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild = undefined;

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      ngZone.run(async () => router.navigate(['/default_route']));
      jest.runAllTimers();

      expect(component.activeMenu).toBeUndefined();
      expect(component.isSidebarShown).toBeFalsy();
    });

    it('should set isSidebarShown to true when it is specified in route', () => {
      jest.useFakeTimers();
      const router: Router = TestBed.inject(Router);
      const ngZone = TestBed.inject(NgZone);
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);

      jest.spyOn(activatedRoute.firstChild.firstChild.snapshot.data, 'isSidebarShown', 'get').mockReturnValue(true);
      navigationFacade.isSidebarShown$ = of(true);
      navigationFacade.isSidebarShownLoaded$ = of(true);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      ngZone.run(() => {
        router.navigate(['/custom_route']);
      });
      jest.runAllTimers();

      expect(component.isSidebarShown).toBeTruthy();
    });

    it('should set to values to snapshot data of childs child if defined', () => {
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild = { 
        firstChild: {
            snapshot: {
              data: {
                topBarElements: 'top_bar_test',
                menuType: 'Projects',
                isSidebarShown: true,
                menuItemIds: 'test',
                shouldChangeExpanded: true
              }
            } 
        },
      };

      const router: Router = TestBed.inject(Router);
      jest.spyOn(router, 'events','get').mockReturnValue(of(new NavigationEnd(1, 'test', 'test')));
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setMenuType').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setTopbarElements').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setActiveMenu').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setShouldChangeExpanded').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setIsSidebarShown').mockImplementation(() => {});

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith('Projects');
      expect(navigationFacade.setTopbarElements).toHaveBeenCalledWith('top_bar_test');
      expect(navigationFacade.setActiveMenu).toHaveBeenCalledWith('test');
      expect(navigationFacade.setShouldChangeExpanded).toHaveBeenCalledWith(true);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
    });


    it('should set to values to snapshot data if defined', () => {
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild = { 
        firstChild: undefined,
        snapshot: {
          data: {
            topBarElements: 'top_bar_test',
            menuType: 'Projects',
            isSidebarShown: true,
            menuItemIds: 'test',
            shouldChangeExpanded: true
          }
        } 
      };

      const router: Router = TestBed.inject(Router);
      jest.spyOn(router, 'events','get').mockReturnValue(of(new NavigationEnd(1, 'test', 'test')));
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setMenuType').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setTopbarElements').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setActiveMenu').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setShouldChangeExpanded').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setIsSidebarShown').mockImplementation(() => {});

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith('Projects');
      expect(navigationFacade.setTopbarElements).toHaveBeenCalledWith('top_bar_test');
      expect(navigationFacade.setActiveMenu).toHaveBeenCalledWith('test');
      expect(navigationFacade.setShouldChangeExpanded).toHaveBeenCalledWith(true);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
    });

    it('should set to default configuration if first childs child is not set and snapshot data is undefined', () => {
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild = { 
        firstChild: undefined,
        snapshot: {
          data: undefined
        } 
      };

      const router: Router = TestBed.inject(Router);
      jest.spyOn(router, 'events','get').mockReturnValue(of(new NavigationEnd(1, 'test', 'test')));
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setMenuType').mockImplementation(() => {});
     
      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith(undefined);
    });

    

    it('should set to default configuration if first child is not set', () => {
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild = undefined;

      const router: Router = TestBed.inject(Router);
      jest.spyOn(router, 'events','get').mockReturnValue(of(new NavigationEnd(1, 'test', 'test')));
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setMenuType').mockImplementation(() => {});

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith(undefined);
    });

    it('should set menuType to Projects and activeMenu to menuEstimates if the event url contains create-estimate', () => {
      const activatedRoute: ActivatedRoute = TestBed.inject(ActivatedRoute);
      (activatedRoute as any).firstChild = undefined;

      const router: Router = TestBed.inject(Router);
      jest.spyOn(router, 'events','get').mockReturnValue(of(<any>{ url: '/create-estimate?ID=123456' }));
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      jest.spyOn(navigationFacade, 'setMenuType').mockImplementation(() => {});
      jest.spyOn(navigationFacade, 'setActiveMenu').mockImplementation(() => {});

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith('Projects');
      expect(navigationFacade.setActiveMenu).toHaveBeenCalledWith(['menuEstimates']);
    });

    it('should set sidebar width to 229px when it isSidebarExpanded is true', () => {
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      navigationFacade.isSidebarExpanded$ = of(true);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isSidebarExpanded).toBeTruthy();
      expect(component.sidebarWidth).toEqual('229px');
    });

    it('should set sidebar width to 56px when it isSidebarExpanded is false', () => {
      jest.useFakeTimers();
      const navigationFacade: NavigationFacade = TestBed.inject(NavigationFacade);
      navigationFacade.isSidebarExpanded$ = of(false);

      const fixture = TestBed.createComponent(LayoutComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isSidebarExpanded).toBeFalsy();
      expect(component.sidebarWidth).toEqual('56px');
    });
  });

  it('should check loadDxMessage', () => {
    fixture = TestBed.createComponent(LayoutComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    const loadMessagesSpy = (subject.localizationFns.loadMessages = jest.fn().mockName('loadMessages'));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    jest
      .spyOn(translation, 'translate')
      .mockImplementation((arg) => 'calendar.today')
      .mockReturnValue('today');

    subject.loadDxMessages();
    const result = {};
    result[translation.getActiveLang()] = { 'dxCalendar-todayButtonText': 'today' };
    expect(loadMessagesSpy).toHaveBeenCalledWith(result);

    const activeLangSpyOn = jest.spyOn(translation, 'getActiveLang');
    activeLangSpyOn.mockReturnValue('de');
    subject.loadDxMessages();
    expect(loadMessagesSpy).toHaveBeenCalledWith({ de: { 'dxCalendar-todayButtonText': 'today' } });

    activeLangSpyOn.mockReturnValue(' ');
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
});
