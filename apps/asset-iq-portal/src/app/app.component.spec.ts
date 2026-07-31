import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import jwt_decode from 'jwt-decode';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AssetIQPortalRoutes } from '../settings/asset-iq-portal-routes';
import * as env from '../environments/environment';
import { AppComponent } from './app.component';

jest.mock('jwt-decode', () => ({
  __esModule: true,
  default: jest.fn(),
}));

(jwt_decode as jest.Mock).mockReturnValue({
  picture: 'https://img.com/default.png',
  email: ['default@trimble.com'],
  name: 'Default User',
});

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;
  let routerEvents$: Subject<unknown>;

  const routerStub = {
    url: '/home',
    events: undefined as unknown as Subject<unknown>['asObservable'],
    navigate: jest.fn(),
  };

  const mockActivatedRoute = {
    firstChild: null,
    snapshot: { data: {} },
  };

  const authApiStub = {
    isAuthenticated$: of(true),
    sessionToken$: of({
      jwt: 'fake.jwt.token',
    }),
    logout: jest.fn(),
  };

  beforeEach(async () => {
    routerEvents$ = new Subject();
    routerStub.events = routerEvents$.asObservable() as any;
    routerStub.url = '/home';
    routerStub.navigate = jest.fn();

    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: AuthenticateApi, useValue: authApiStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize subscriptions in constructor and update showLayout', () => {
    routerEvents$.next(new NavigationEnd(1, '/home', '/home'));

    expect(component.showLayout).toBe(true);
    expect(component.selectedPath).toBe('home');
  });

  it('should hide layout when the user is not authenticated', async () => {
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        {
          provide: AuthenticateApi,
          useValue: { ...authApiStub, isAuthenticated$: of(false) },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    const unauthenticatedFixture = TestBed.createComponent(AppComponent);
    unauthenticatedFixture.detectChanges();

    expect(unauthenticatedFixture.componentInstance.showLayout).toBe(false);
  });

  it('should decode token and call setUserCard with email array', () => {
    const claims = { picture: 'img.png', email: ['a@b.com'], name: 'John Doe' };
    (jwt_decode as jest.Mock).mockReturnValue(claims);
    const setUserCardSpy = jest.spyOn(component as any, 'setUserCard');

    component.ngOnInit();

    expect(setUserCardSpy).toHaveBeenCalledWith('img.png', 'a@b.com', 'John Doe');
  });

  it('should decode token and use string email when not an array', async () => {
    (jwt_decode as jest.Mock).mockReturnValue({
      picture: 'img.png',
      email: 'string@trimble.com',
      name: 'Jane Doe',
    });

    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: AuthenticateApi, useValue: authApiStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    const nextFixture = TestBed.createComponent(AppComponent);
    nextFixture.detectChanges();

    expect(nextFixture.componentInstance.userCard.email).toBe('string@trimble.com');
    expect(nextFixture.componentInstance.userCard.initials).toBe('JD');
  });

  it('should not set user card when session token is null', async () => {
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        {
          provide: AuthenticateApi,
          useValue: { ...authApiStub, sessionToken$: of(null) },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    const nextFixture = TestBed.createComponent(AppComponent);
    const setUserCardSpy = jest.spyOn(nextFixture.componentInstance as any, 'setUserCard');
    nextFixture.detectChanges();

    expect(setUserCardSpy).not.toHaveBeenCalled();
  });

  it('should not set user card when claims are falsy', async () => {
    (jwt_decode as jest.Mock).mockReturnValue(null);

    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: AuthenticateApi, useValue: authApiStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    const nextFixture = TestBed.createComponent(AppComponent);
    const setUserCardSpy = jest.spyOn(nextFixture.componentInstance as any, 'setUserCard');
    nextFixture.detectChanges();

    expect(setUserCardSpy).not.toHaveBeenCalled();
  });

  it('should hide layout elements if route has hideLayoutElements true', () => {
    const route: any = {
      firstChild: null,
      snapshot: { data: { hideLayoutElements: true } },
    };

    expect((component as any).isLayoutElementsHidden(route)).toBe(true);
  });

  it('should detect layout hidden from nested child route data', () => {
    const childRoute: any = {
      firstChild: null,
      snapshot: { data: { hideLayoutElements: false } },
    };
    const route: any = {
      firstChild: childRoute,
      snapshot: { data: { hideLayoutElements: true } },
    };

    expect((component as any).isLayoutElementsHidden(route)).toBe(false);
  });

  it('should navigate on select menu', () => {
    component.onSelectMenu('home');

    expect(routerStub.navigate).toHaveBeenCalledWith(['/', 'home']);
    expect(component.selectedPath).toBe('home');
  });

  it('should update expanded on mainMenuOpenChange', () => {
    component.mainMenuOpenChange({ detail: true });
    expect(component.expanded).toBe(true);
  });

  it('should update expanded on onExpandedChange', () => {
    component.onExpandedChange({ detail: false });
    expect(component.expanded).toBe(false);
  });

  it('should toggle profile menu open state', () => {
    component.isProfileMenuOpen = false;
    component.toggleProfileUserMenu();
    expect(component.isProfileMenuOpen).toBe(true);

    component.toggleProfileUserMenu();
    expect(component.isProfileMenuOpen).toBe(false);
  });

  it('should open MyTrimble in a new tab', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);

    component.onMyTrimbleClick();

    expect(openSpy).toHaveBeenCalledWith(env.environment.myProfileUrl, '_blank', 'noopener,noreferrer');
    openSpy.mockRestore();
  });

  it('should call logout on sign out', () => {
    component.onSignOutClick();

    expect(authApiStub.logout).toHaveBeenCalledWith(AssetIQPortalRoutes.Transition);
  });

  it('should close profile menu when clicking outside', () => {
    component.isProfileMenuOpen = true;
    const target = document.createElement('div');
    jest.spyOn(target, 'closest').mockReturnValue(null);

    component.onClickOutside(target);

    expect(component.isProfileMenuOpen).toBe(false);
  });

  it('should not close profile menu when clicking inside', () => {
    component.isProfileMenuOpen = true;
    const target = document.createElement('div');
    jest.spyOn(target, 'closest').mockReturnValue(true as any);

    component.onClickOutside(target);

    expect(component.isProfileMenuOpen).toBe(true);
  });

  it('should correctly set user card details', () => {
    (component as any).setUserCard('https://img.com/pic.png', 'test@trimble.com', 'John Doe');

    expect(component.userCard.name).toBe('John Doe');
    expect(component.userCard.email).toBe('test@trimble.com');
    expect(component.userCard.avatarSrc).toBe('https://img.com/pic.png');
    expect(component.userCard.initials).toBe('JD');
  });

  it('should remove avatarSrc if picture contains default_profile', () => {
    (component as any).setUserCard('default_profile_pic.png', 'a@b.com', 'Alice Bob');

    expect(component.userCard.avatarSrc).toBeUndefined();
    expect(component.userCard.initials).toBe('AB');
  });

  it('should return empty initials for empty name', () => {
    expect((component as any).getInitials('')).toBe('');
    expect((component as any).getInitials(undefined)).toBe('');
  });
});
