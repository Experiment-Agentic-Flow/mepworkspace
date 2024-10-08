import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { cold } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { menuType } from '../menu/menu-type';
import { NavigationStateService } from './navigation-state.service';
import { ActivatedRouteSnapshot, ActivationEnd, Router, RouterEvent } from '@angular/router';

describe('NavigationStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NavigationStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, {
              isAuthenticated$: EMPTY,
              userName$: EMPTY,
              logout: () => {},
            }),
        },
        { provide: CustomerFacade, useFactory: () => MockService(CustomerFacade, { customer$: EMPTY }) },
        {
          provide: MenuConfigFactory,
          useFactory: () =>
            MockService(MenuConfigFactory, {
              getMenuOptions: () => EMPTY,
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () => MockService(NavigationFacade),
        },
      ],
    });
  });

  it('should set companyName to the name of the customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = cold('a', { a: { accountName: 'test' } });

    const subject = TestBed.inject(NavigationStateService);

    expect(subject.companyName$).toBeObservable(cold('a', { a: 'test' }));
  });

  it('should set canSignOut as true', (done) => {
    const subject = TestBed.inject(NavigationStateService);

    subject.canSignOut$.subscribe((canSignOut) => {
      expect(canSignOut).toEqual(true);
      done();
    });
  });

  it('should set companyName to undefined if customer is undefined', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = cold('a', { a: undefined });

    const subject = TestBed.inject(NavigationStateService);

    expect(subject.companyName$).toBeObservable(cold('a', { a: undefined }));
  });

  it('should call authentication facade logout on logout', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = jest.spyOn(mepAuthenticateFacade, 'logout');

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);
    subject.logout();

    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should get the menuOptions when menu type is loaded', () => {
    const menuConfigFactory = TestBed.inject(MenuConfigFactory);
    const getMenuOptionsSpy = jest.spyOn(menuConfigFactory, 'getMenuOptions').mockImplementation(() => of({} as any));
    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.menuType$ = of(menuType.home);
    navigationFacade.isMenuTypeLoaded$ = of(true);

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);

    const emits = [];
    subject.menuOptions$.subscribe((menuOptions) => emits.push(menuOptions));

    expect(emits[0]).toEqual({});
    expect(getMenuOptionsSpy).toHaveBeenCalled();
  });

  [
    {
      tabletView: true,
      expected: '../assets/images/sxmobile-logo-full.svg',
    },
    {
      tabletView: false,
      expected: '../assets/images/sxmobile-logo.svg',
    },
    {
      tabletView: undefined,
      expected: '../assets/images/sxmobile-logo.svg',
    },
  ].forEach((next) => {
    it('should get the header Icon', () => {
      const subject: NavigationStateService = TestBed.inject(NavigationStateService);
      subject['tabletView'] = next.tabletView;

      const result = subject.getHeaderIcon();

      expect(result).toEqual(next.expected);
    });
  });

  it('should get navigation settings icons', (done) => {
    const path = '../assets/images/';
    const search = {
      path: path + 'search.svg',
      name: 'search',
    };
    const quickList = {
      path: path + 'quick-list-black.svg',
      name: 'quick-list',
    };

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);
    subject.projectsDropdownVisible = true;
    subject.navSettingsIcons$.next([search, quickList]);

    subject.getNavSettingsIcons().subscribe((result) => {
      const expected = [search, quickList];

      expect(result).toEqual(expected);
      done();
    });

    subject.setNavSettingsIcons();
  });

  it('should update navSettingsIcons$ based on projectsDropdownVisible and searchIconVisible', () => {
    const subject: NavigationStateService = TestBed.inject(NavigationStateService);
    const path = '../assets/images/';
    const search = {
      path: path + 'search.svg',
      name: 'search',
    };
    const quickList = {
      path: path + 'quick-list-black.svg',
      name: 'quick-list',
    };
    const navSettingsIconsSpy = jest.spyOn(subject.navSettingsIcons$, 'next');
    subject.projectsDropdownVisible = true;
    subject.searchIconVisible = true;
    subject.setNavSettingsIcons();
    expect(navSettingsIconsSpy).toHaveBeenCalledWith([search, quickList]);
    subject.searchIconVisible = false;
    subject.setNavSettingsIcons();
    expect(navSettingsIconsSpy).toHaveBeenCalledWith([quickList]);
    subject.projectsDropdownVisible = false;
    subject.setNavSettingsIcons();
    expect(navSettingsIconsSpy).toHaveBeenCalledWith([]);
    expect(navSettingsIconsSpy).toHaveBeenCalledTimes(3);
    navSettingsIconsSpy.mockRestore();
  });

  describe('router events', () => {
    const eventSubject = new ReplaySubject<RouterEvent | ActivationEnd>(1);
    const router: Router = {
      navigate: () => {},
    } as any;
    const routerMock = {
      navigate: router.navigate,
      events: eventSubject.asObservable(),
      get url() {
        return '/projects';
      },
    };

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [{ provide: Router, useValue: routerMock }],
      });
    });

    it('should update projectId$ on ActivationEnd with params', fakeAsync(() => {
      const service = TestBed.inject(NavigationStateService);
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'navigate');

      const mockActivatedRouteSnapshot: ActivatedRouteSnapshot = {
        url: [{ path: 'projects' }, { path: '2' }],
        params: { projectId: '2' },
      } as any;

      eventSubject.next(new ActivationEnd(mockActivatedRouteSnapshot));
      tick();

      service.projectId$.subscribe((projectId) => {
        expect(projectId).toBe('2');
      });
    }));
  });

  describe('iconClick', () => {
    it('should set next clickedIcon$', () => {
      const service = TestBed.inject(NavigationStateService);
      const clickedIconSpy = jest.spyOn(service.clickedIcon$, 'next');
      const iconName = 'search';

      service.iconClick(iconName);

      expect(clickedIconSpy).toHaveBeenCalledWith(iconName);
    });
  });

  describe('icons', () => {
    let service: NavigationStateService;

    beforeEach(() => {
      service = TestBed.inject(NavigationStateService);
    });

    it('should return the correct searchIcon object', () => {
      const expectedSearchIcon = {
        path: '../assets/images/search.svg',
        name: 'search',
      };

      expect(service.searchIcon).toEqual(expectedSearchIcon);
    });

    it('should return the correct quickListIcon object', () => {
      const expectedQuickListIcon = {
        path: '../assets/images/quick-list-black.svg',
        name: 'quick-list',
      };

      expect(service.quickListIcon).toEqual(expectedQuickListIcon);
    });
  });
});
