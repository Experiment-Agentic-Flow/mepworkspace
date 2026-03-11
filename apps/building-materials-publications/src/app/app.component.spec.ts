import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject, Subject } from 'rxjs';
import { AppComponent } from './app.component';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import jwt_decode from 'jwt-decode';

jest.mock('devextreme-validator', () => ({
  validateDevExtremeLicense: jest.fn(),
}));

jest.mock('jwt-decode', () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe('AppComponent', () => {
  let mockMepAuthenticateFacade: Partial<MepAuthenticateFacade>;
  let sessionTokenSubject: Subject<SessionToken | null>;
  let isAuthenticatedSubject: BehaviorSubject<boolean>;

  beforeEach(async () => {
    jest.clearAllMocks();
    sessionTokenSubject = new Subject<SessionToken | null>();
    isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
    mockMepAuthenticateFacade = {
      sessionToken$: sessionTokenSubject.asObservable(),
      isAuthenticated$: isAuthenticatedSubject.asObservable(),
      authenticatedLogin: jest.fn(),
      logout: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), { provide: MepAuthenticateFacade, useValue: mockMepAuthenticateFacade }],
    }).compileComponents();
  });

  it('should be created', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app).toBeTruthy();
  });

  it('should keep layout hidden when not authenticated', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app.showLayout).toBe(false);
  });

  it('should show layout when authenticated', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    isAuthenticatedSubject.next(true);

    expect(app.showLayout).toBe(true);
  });

  it('should call authenticatedLogin when sessionToken is provided', () => {
    TestBed.createComponent(AppComponent);
    sessionTokenSubject.next({ jwt: 'token.jwt' } as SessionToken);

    expect(mockMepAuthenticateFacade.authenticatedLogin).toHaveBeenCalledTimes(1);
  });

  it('should not call authenticatedLogin when sessionToken is null', () => {
    TestBed.createComponent(AppComponent);
    sessionTokenSubject.next(null);

    expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
  });

  it('should not call authenticatedLogin when sessionToken is undefined', () => {
    TestBed.createComponent(AppComponent);
    sessionTokenSubject.next(undefined as unknown as SessionToken);

    expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
  });

  it('should decode token and map user card data on init', () => {
    (jwt_decode as jest.Mock).mockReturnValue({
      exp: '2099-01-00T00:00:00.000Z',
      picture: 'https://example.com/profile.jpg',
      email: ['test@trimble.com'],
      name: 'Test User',
    });

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    fixture.detectChanges();
    sessionTokenSubject.next({ jwt: 'token.jwt' } as SessionToken);

    expect(app.userCard).toEqual({
      name: 'Test User',
      email: 'test@trimble.com',
      avatarSrc: 'https://example.com/profile.jpg',
      initials: 'Test User',
      avatarAlt: 'Test User',
    });
  });

  it('should keep avatarSrc undefined for default profile images', () => {
    (jwt_decode as jest.Mock).mockReturnValue({
      exp: '2099-01-00T00:00:00.000Z',
      picture: 'https://example.com/default_profile.jpg',
      email: ['test@trimble.com'],
      name: 'Test User',
    });

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    fixture.detectChanges();
    sessionTokenSubject.next({ jwt: 'token.jwt' } as SessionToken);

    expect(app.userCard.avatarSrc).toBeUndefined();
  });

  it('should set safe defaults when optional claims are missing', () => {
    (jwt_decode as jest.Mock).mockReturnValue({
      exp: '2099-01-00T00:00:00.000Z',
    });

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    fixture.detectChanges();
    sessionTokenSubject.next({ jwt: 'token.jwt' } as SessionToken);

    expect(app.userCard).toEqual({
      name: '',
      email: '',
      avatarSrc: undefined,
      initials: '',
      avatarAlt: '',
    });
  });

  it('should toggle profile menu state', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app.isProfileMenuOpen).toBe(false);

    app.toggleProfileUserMenu();
    expect(app.isProfileMenuOpen).toBe(true);

    app.toggleProfileUserMenu();
    expect(app.isProfileMenuOpen).toBe(false);
  });

  it('should call logout on sign out click', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.onSignOutClick();

    expect(mockMepAuthenticateFacade.logout).toHaveBeenCalledTimes(1);
  });

  it('should close profile menu when clicking outside', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    app.isProfileMenuOpen = true;
    app.onClickOutside(document.createElement('div'));

    expect(app.isProfileMenuOpen).toBe(false);
  });

  it('should keep profile menu open when clicking inside user menu', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    const menu = document.createElement('div');
    menu.className = 'custom-user-menu';
    const child = document.createElement('span');
    menu.appendChild(child);
    document.body.appendChild(menu);

    app.isProfileMenuOpen = true;
    app.onClickOutside(child);

    expect(app.isProfileMenuOpen).toBe(true);

    document.body.removeChild(menu);
  });

  it('should keep profile menu open when clicking on user icon', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    const icon = document.createElement('div');
    icon.className = 'custom-user-icon';
    document.body.appendChild(icon);

    app.isProfileMenuOpen = true;
    app.onClickOutside(icon);

    expect(app.isProfileMenuOpen).toBe(true);

    document.body.removeChild(icon);
  });

  it('should unsubscribe when component is destroyed', () => {
    const fixture = TestBed.createComponent(AppComponent);

    fixture.destroy();
    sessionTokenSubject.next({ jwt: 'token.jwt' } as SessionToken);

    expect(mockMepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
  });
});
