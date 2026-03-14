import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, Subject } from 'rxjs';
import { AppComponent } from './app.component';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

jest.mock('devextreme-validator', () => ({
  validateDevExtremeLicense: jest.fn(),
}));

jest.mock('jwt-decode', () => ({
  __esModule: true,
  default: jest.fn(),
}));

import jwt_decode from 'jwt-decode';

describe('AppComponent', () => {
  let sessionTokenSubject: BehaviorSubject<SessionToken | null | undefined>;
  let isAuthenticatedSubject: BehaviorSubject<boolean>;
  let routerEventsSubject: Subject<any>;

  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let routerMock: Partial<Router>;
  let activatedRouteMock: Partial<ActivatedRoute>;

  const buildActivatedRoute = (hideLayoutElements: boolean): Partial<ActivatedRoute> => ({
    firstChild: null as any,
    snapshot: {
      data: { hideLayoutElements },
    } as any,
  });

  beforeEach(async () => {
    sessionTokenSubject = new BehaviorSubject<SessionToken | null | undefined>(undefined);
    isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
    routerEventsSubject = new Subject<any>();

    mockMepAuthenticateFacade = {
      sessionToken$: sessionTokenSubject.asObservable() as any,
      isAuthenticated$: isAuthenticatedSubject.asObservable() as any,
      authenticatedLogin: jest.fn(),
      logout: jest.fn(),
    };

    routerMock = {
      url: '/file-processing',
      events: routerEventsSubject.asObservable(),
      navigate: jest.fn(),
    };

    activatedRouteMock = buildActivatedRoute(false);

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
      ],
    }).compileComponents();

    jest.clearAllMocks();
  });

  it('should be created', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app).toBeTruthy();
  });

  describe('constructor sessionToken$ subscription', () => {
    it('should NOT call authenticatedLogin when sessionToken is undefined/null', () => {
      TestBed.createComponent(AppComponent);

      sessionTokenSubject.next(undefined);
      sessionTokenSubject.next(null);

      expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
    });

    it('should call authenticatedLogin when sessionToken is provided', () => {
      TestBed.createComponent(AppComponent);

      sessionTokenSubject.next({ jwt: 'token.jwt' } as any);

      expect(mockMepAuthenticateFacade.authenticatedLogin).toHaveBeenCalledTimes(1);
    });

    it('should unsubscribe from constructor subscription when component is destroyed', () => {
      const fixture = TestBed.createComponent(AppComponent);

      fixture.destroy();
      sessionTokenSubject.next({ jwt: 'token.jwt' } as any);

      expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
    });
  });

  describe('layout visibility (combineLatest of navigationEnd$ and isAuthenticated$)', () => {
    it('should set selectedPath from router.url and showLayout=true when authenticated and route does not hide layout', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      isAuthenticatedSubject.next(true);

      expect(app.selectedPath).toBe('file-processing');
      expect(app.showLayout).toBe(true);
    });

    it('should set showLayout=false when route hides layout elements even if authenticated', () => {
      TestBed.resetTestingModule();
      activatedRouteMock = buildActivatedRoute(true);

      TestBed.configureTestingModule({
        imports: [AppComponent],
        providers: [
          { provide: Router, useValue: routerMock },
          { provide: ActivatedRoute, useValue: activatedRouteMock },
          { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade },
        ],
      });

      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      isAuthenticatedSubject.next(true);

      expect(app.showLayout).toBe(false);
    });

    it('should update selectedPath when a NavigationEnd event arrives', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      isAuthenticatedSubject.next(true);
      expect(app.selectedPath).toBe('file-processing');

      (routerMock as any).url = '/another';
      routerEventsSubject.next(new NavigationEnd(1, '/another', '/another'));

      expect(app.selectedPath).toBe('another');
      expect(app.showLayout).toBe(true);
    });
  });

  describe('ngOnInit user card setup', () => {
    it('should decode token and set userCard (avatarSrc undefined when picture contains default_profile)', () => {
      (jwt_decode as jest.Mock).mockReturnValue({
        picture: 'https://example.com/default_profile.png',
        email: ['user@example.com'],
        name: 'John Doe',
      });

      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.ngOnInit();
      sessionTokenSubject.next({ jwt: 'token.jwt' } as any);

      expect(jwt_decode).toHaveBeenCalled();
      expect(app.userCard).toEqual({
        name: 'John Doe',
        email: 'user@example.com',
        avatarSrc: undefined,
        initials: 'John Doe',
      });
    });

    it('should set avatarSrc when picture does NOT contain default_profile', () => {
      (jwt_decode as jest.Mock).mockReturnValue({
        picture: 'https://example.com/avatar.png',
        email: ['user@example.com'],
        name: 'Jane Doe',
      });

      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.ngOnInit();
      sessionTokenSubject.next({ jwt: 'token.jwt' } as any);

      expect(app.userCard.avatarSrc).toBe('https://example.com/avatar.png');
      expect(app.userCard.email).toBe('user@example.com');
      expect(app.userCard.initials).toBe('Jane Doe');
    });

    it('should NOT decode token when sessionToken is falsy', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.ngOnInit();
      sessionTokenSubject.next(null);

      expect(jwt_decode).not.toHaveBeenCalled();
    });
  });

  describe('menu + ui handlers', () => {
    it('onSelectMenu should set selectedPath and navigate', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.onSelectMenu('file-processing');

      expect(app.selectedPath).toBe('file-processing');
      expect(routerMock.navigate).toHaveBeenCalledWith(['/', 'file-processing']);
    });

    it('mainMenuOpenChange should update expanded', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.mainMenuOpenChange({ detail: true } as CustomEvent<boolean>);
      expect(app.expanded).toBe(true);

      app.mainMenuOpenChange({ detail: false } as CustomEvent<boolean>);
      expect(app.expanded).toBe(false);
    });

    it('onExpandedChange should update expanded', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.onExpandedChange({ detail: true } as CustomEvent<boolean>);
      expect(app.expanded).toBe(true);
    });

    it('toggleProfileUserMenu should toggle isProfileMenuOpen', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      expect(app.isProfileMenuOpen).toBe(false);
      app.toggleProfileUserMenu();
      expect(app.isProfileMenuOpen).toBe(true);
      app.toggleProfileUserMenu();
      expect(app.isProfileMenuOpen).toBe(false);
    });

    it('onSignOutClick should call logout', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.onSignOutClick();

      expect(mockMepAuthenticateFacade.logout).toHaveBeenCalledTimes(1);
    });

    it('onClickOutside should close profile menu when clicked outside', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.isProfileMenuOpen = true;

      const targetElement = {
        closest: jest.fn().mockReturnValue(null),
      } as any as HTMLElement;

      app.onClickOutside(targetElement);

      expect(app.isProfileMenuOpen).toBe(false);
    });

    it('onClickOutside should NOT close profile menu when clicked inside user menu/icon', () => {
      const fixture = TestBed.createComponent(AppComponent);
      const app = fixture.componentInstance;

      app.isProfileMenuOpen = true;

      const targetElement = {
        closest: jest.fn((selector: string) => {
          if (selector === '.custom-user-menu') return {} as any;
          return null;
        }),
      } as any as HTMLElement;

      app.onClickOutside(targetElement);

      expect(app.isProfileMenuOpen).toBe(true);
    });
  });
});
