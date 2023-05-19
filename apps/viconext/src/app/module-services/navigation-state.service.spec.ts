import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { MenuConfigFactory } from '../menu/menu-config-factory';
import { menuType } from '../menu/menu-type';
import { NavigationStateService } from './navigation-state.service';

describe('NavigationStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        NavigationStateService,
        {
          provide: MepAuthenticateFacade,
          useFactory: () =>
            MockService(MepAuthenticateFacade, { isAuthenticated$: EMPTY, userName$: EMPTY, logout: () => {} }),
        },
        {
          provide: MenuConfigFactory,
          useFactory: () =>
            MockService(MenuConfigFactory, {
              getMenuOptions: () => EMPTY,
            }),
        },
        {
          provide: NavigationFacade,
          useFactory: () =>
            MockService(NavigationFacade, {
              menuType$: EMPTY,
              isMenuTypeLoaded$: EMPTY,
            }),
        },
      ],
    });
  });

  it('should set canSignOut as true', (done) => {
    const subject = TestBed.inject(NavigationStateService);

    subject.canSignOut$.subscribe((canSignOut) => {
      expect(canSignOut).toEqual(true);
      done();
    });
  });

  it('should get the menuOptions when menu type is loaded', () => {
    const menuConfigFactory = TestBed.inject(MenuConfigFactory);
    const getMenuOptionsSpy = spyOn(menuConfigFactory, 'getMenuOptions').and.callFake(() => of({} as any));

    const navigationFacade = TestBed.inject(NavigationFacade);
    navigationFacade.menuType$ = of(menuType.home);
    navigationFacade.isMenuTypeLoaded$ = of(true);

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);
    const emits = [];
    subject.menuOptions$.subscribe((menuOptions) => emits.push(menuOptions));

    expect(emits[0]).toEqual({});
    expect(getMenuOptionsSpy).toHaveBeenCalled();
  });

  it('should call authentication facade logout on logout', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const logoutSpy = spyOn(mepAuthenticateFacade, 'logout');

    const subject: NavigationStateService = TestBed.inject(NavigationStateService);
    subject.logout();

    expect(logoutSpy).toHaveBeenCalled();
  });

  it('should get the header Icon', () => {
    const subject: NavigationStateService = TestBed.inject(NavigationStateService);

    const result = subject.getHeaderIcon();

    expect(result).toEqual('../assets/images/LiveCountLogo.svg');
  });
});
