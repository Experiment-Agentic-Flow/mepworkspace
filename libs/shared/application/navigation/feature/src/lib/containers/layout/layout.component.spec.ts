import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { LoggerConfigService } from '@hcworkspace/shared/legacy/logger';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { UserSettingsMenuComponent } from '@hcworkspace/shared/application/navigation/feature';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { HotkeysCheatsheetComponent } from 'angular2-hotkeys';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { EMPTY, of, Subject } from 'rxjs';
import { LeftNavigationComponent } from './../../components/left-navigation/left-navigation.component';
import { TopNavigationComponent } from './../top-navigation/top-navigation.component';
import { LayoutComponent } from './layout.component';
import { BreadcrumbComponent } from '@hcworkspace/shared/user-interface/xng-breadcrumb';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { RouterTestingModule } from '@angular/router/testing';

describe('LayoutComponent', () => {
  let component: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;
  let router: Router;
  let routerEvents: Subject<NavigationEnd>;
  let activatedRoute: jest.Mocked<Partial<ActivatedRoute>>;
  let navigationFacade: NavigationFacade;

  beforeEach(() => {
    routerEvents = new Subject<NavigationEnd>();
    router = MockService(Router, {
      events: routerEvents.asObservable(),
      navigate: jest.fn(),
    });

    const firstChildSnapshotData = {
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
      get menuItemIds() {
        return '';
      },

      get shouldChangeExpanded() {
        return false;
      },
    };

    const firstChildMock = {
      snapshot: {
        data: firstChildSnapshotData,
      },
    };

    activatedRoute = {
      firstChild: {
        firstChild: firstChildMock,
      },
    } as unknown as jest.Mocked<Partial<ActivatedRoute>>;

    navigationFacade = MockService(NavigationFacade, {
      menuType$: EMPTY,
      topbarElements$: EMPTY,
      activeMenu$: EMPTY,
      isSidebarExpanded$: EMPTY,
      isSidebarShown$: EMPTY,
      title$: EMPTY,
      homeRoute$: EMPTY,
      shouldChangeExpanded$: EMPTY,
      isSidebarShownLoaded$: EMPTY,
    });
    spyOnAllFunctions(navigationFacade);

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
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
      ],
      providers: [
        { provide: Store, useValue: MockService(Store, { select: () => of(), dispatch: () => {}, pipe: () => of() }) },
        { provide: NavigationFacade, useValue: navigationFacade },
        { provide: LoggerConfigService, useValue: {} },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: activatedRoute },
      ],
    }).compileComponents();
  });

  function initComponent() {
    fixture = TestBed.createComponent(LayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create the app', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  describe('Constructor', () => {
    it('should set activeMenu and isSidebarShown to undefined if the route has no data', () => {
      initComponent();

      const navEventDefaultUrl = new NavigationEnd(1, '/default_route', '/default_route');
      routerEvents.next(navEventDefaultUrl);

      expect(component.activeMenu).toBeUndefined();
      expect(component.isSidebarShown).toBeFalsy();
    });

    it('should set activeMenu and isSidebarShown to undefined if the activatedRoute has no child', () => {
      Object.defineProperty(activatedRoute, 'firstChild', { get: jest.fn(() => undefined) });
      initComponent();

      const navEventDefaultUrl = new NavigationEnd(1, '/default_route', '/default_route');
      routerEvents.next(navEventDefaultUrl);

      expect(component.activeMenu).toBeUndefined();
      expect(component.isSidebarShown).toBeFalsy();
    });

    it('should set isSidebarShown to true when it is specified in route', () => {
      jest.spyOn(activatedRoute.firstChild.firstChild.snapshot.data, 'isSidebarShown', 'get').mockReturnValue(true);
      navigationFacade.isSidebarShown$ = of(true);
      navigationFacade.isSidebarShownLoaded$ = of(true);
      initComponent();

      const navEventCustomUrl = new NavigationEnd(1, '/custom_route', '/custom_route');
      routerEvents.next(navEventCustomUrl);

      expect(component.isSidebarShown).toBeTruthy();
    });

    it('should set to values to snapshot data of childs child if defined', () => {
      const firstChildMock = {
        firstChild: {
          snapshot: {
            data: {
              topBarElements: 'top_bar_test',
              menuType: 'Projects',
              isSidebarShown: true,
              menuItemIds: 'test',
              shouldChangeExpanded: true,
            },
          },
        },
      };
      Object.defineProperty(activatedRoute, 'firstChild', {
        get: jest.fn(() => ({
          firstChild: firstChildMock,
        })),
      });
      initComponent();

      const navEventUrl = new NavigationEnd(1, 'test', 'test');
      routerEvents.next(navEventUrl);

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith('Projects');
      expect(navigationFacade.setTopbarElements).toHaveBeenCalledWith('top_bar_test');
      expect(navigationFacade.setActiveMenu).toHaveBeenCalledWith('test');
      expect(navigationFacade.setShouldChangeExpanded).toHaveBeenCalledWith(true);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
    });

    it('should set to values to snapshot data if defined', () => {
      const firstChildMock = {
        firstChild: undefined,
        snapshot: {
          data: {
            topBarElements: 'top_bar_test',
            menuType: 'Projects',
            isSidebarShown: true,
            menuItemIds: 'test',
            shouldChangeExpanded: true,
          },
        },
      };
      Object.defineProperty(activatedRoute, 'firstChild', {
        get: jest.fn(() => ({
          firstChild: firstChildMock,
        })),
      });
      initComponent();

      const navEventUrl = new NavigationEnd(1, 'test', 'test');
      routerEvents.next(navEventUrl);

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith('Projects');
      expect(navigationFacade.setTopbarElements).toHaveBeenCalledWith('top_bar_test');
      expect(navigationFacade.setActiveMenu).toHaveBeenCalledWith('test');
      expect(navigationFacade.setShouldChangeExpanded).toHaveBeenCalledWith(true);
      expect(navigationFacade.setIsSidebarShown).toHaveBeenCalledWith(true);
    });

    it('should set to default configuration if first childs child is not set and snapshot data is undefined', () => {
      const firstChildMock = {
        firstChild: undefined,
        snapshot: {
          data: undefined,
        },
      };
      Object.defineProperty(activatedRoute, 'firstChild', {
        get: jest.fn(() => ({
          firstChild: firstChildMock,
        })),
      });
      initComponent();

      const navEventUrl = new NavigationEnd(1, 'test', 'test');
      routerEvents.next(navEventUrl);

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith(undefined);
    });

    it('should set to default configuration if first child is not set', () => {
      Object.defineProperty(activatedRoute, 'firstChild', { get: jest.fn(() => undefined) });
      initComponent();

      const navEventUrl = new NavigationEnd(1, 'test', 'test');
      routerEvents.next(navEventUrl);

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith(undefined);
    });

    it('should set menuType to Projects and activeMenu to menuEstimates if the event url contains create-estimate', () => {
      Object.defineProperty(activatedRoute, 'firstChild', { get: jest.fn(() => undefined) });
      initComponent();

      const navEventCreateEstimateUrl = new NavigationEnd(
        1,
        '/create-estimate?ID=123456',
        '/create-estimate?ID=123456'
      );
      routerEvents.next(navEventCreateEstimateUrl);

      expect(navigationFacade.setMenuType).toHaveBeenCalledWith('Projects');
      expect(navigationFacade.setActiveMenu).toHaveBeenCalledWith(['menuEstimates']);
    });

    it('should set sidebar width to 229px when it isSidebarExpanded is true', () => {
      navigationFacade.isSidebarExpanded$ = of(true);

      initComponent();

      expect(component.isSidebarExpanded).toBeTruthy();
      expect(component.sidebarWidth).toEqual('229px');
    });

    it('should set sidebar width to 56px when it isSidebarExpanded is false', () => {
      navigationFacade.isSidebarExpanded$ = of(false);

      initComponent();

      expect(component.isSidebarExpanded).toBeFalsy();
      expect(component.sidebarWidth).toEqual('56px');
    });
  });

  it('should check loadDxMessage', () => {
    initComponent();

    const loadMessagesSpy = (component.localizationFns.loadMessages = jest.fn().mockName('loadMessages'));
    const translation: TranslocoService = TestBed.inject(TranslocoService);
    jest
      .spyOn(translation, 'translate')
      .mockImplementation((arg) => 'calendar.today')
      .mockReturnValue('today');

    component.loadDxMessages();
    const result = {};
    result[translation.getActiveLang()] = { 'dxCalendar-todayButtonText': 'today' };
    expect(loadMessagesSpy).toHaveBeenCalledWith(result);

    const activeLangSpyOn = jest.spyOn(translation, 'getActiveLang');
    activeLangSpyOn.mockReturnValue('de');
    component.loadDxMessages();
    expect(loadMessagesSpy).toHaveBeenCalledWith({ de: { 'dxCalendar-todayButtonText': 'today' } });

    activeLangSpyOn.mockReturnValue(' ');
    component.loadDxMessages();
    expect(loadMessagesSpy).toHaveBeenCalledWith({ 'en-US': { 'dxCalendar-todayButtonText': 'today' } });
  });

  describe('busy spinner', () => {
    it('should show a large spinner when showBusy$ is true', () => {
      initComponent();
      component.showBusy$ = of(true);
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeTruthy();
      expect(spinner.mepSpinnerSize).toEqual('large');
      expect(spinner.mepSpinnerPosition).toEqual('centre');
    });

    it('should not show a spinner when when showBusy$ is false', () => {
      initComponent();
      component.showBusy$ = of(false);
      fixture.detectChanges();

      const spinner = fixture.debugElement.query(By.directive(SpinnerDirective)).injector.get(SpinnerDirective);

      expect(spinner.mepSpinner).toBeFalsy();
    });
  });
});
