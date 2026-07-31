import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AppComponent } from './app.component';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import jwt_decode from 'jwt-decode';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';
import { SpinnerFacade } from './+state/spinner/spinner.facade';
import { ToastMessageFacade } from './+state/toast-message/toast-message.facade';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import * as env from '../environments/environment';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { InfoModal } from '@hcworkspace/admin-assist-portal/shared/feature';
import { TranslocoService } from '@jsverse/transloco';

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
  let routerEvents$: Subject<any> = new Subject<any>();

  //#region Service Mocks

  const routerStub = {
    url: '/dashboard',
    events: routerEvents$.asObservable(),
    navigate: jest.fn(),
  } as Partial<Router>;

  const mockActivatedRoute = {
    firstChild: null,
    snapshot: { data: {} },
  };

  const spinnerFacadeStub = {
    showSpinner$: of(false),
    hideSpinner: jest.fn()
  };

  const toastMessageFacadeStub = {
    toastMessage$: of(undefined),
    resetToastMessageConfig: jest.fn(),
  };

  const sharedApiServiceStub = {
    showModal: jest.fn(),
    infoModal$: of(undefined),
  };

  const translocoServiceStub = {
    translate: jest.fn(),
  };

  const authApiStub = {
    isAuthenticated$: of(true),
    sessionToken$: of({
      jwt: 'fake.jwt.token',
    }),
    logout: jest.fn(),
  };

  //#endregion

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: Router, useFactory: () => routerStub },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: SpinnerFacade, useValue: spinnerFacadeStub },
        { provide: SharedApiService, useValue: sharedApiServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: ToastMessageFacade, useValue: toastMessageFacadeStub },
        { provide: AuthenticateApi, useValue: authApiStub },
        provideZoneChangeDetection(),
      ],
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

  it(`should have as title 'Admin Assist Portal'`, () => {
    expect(component.title).toEqual('Admin Assist Portal');
  });

  it('should open the info modal with the right configuration', () => {
    let sharedApiService = TestBed.inject(SharedApiService);
    let translocoService = TestBed.inject(TranslocoService);
    let showModalSpy = jest.spyOn(sharedApiService, 'showModal');

    const translations: Record<string, string> = {
      'infoModal.title': 'Fake Title',
      'infoModal.subtitle': 'Fake Message',
      'infoModal.confirmBtn': 'Confirm',
    };

    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => translations[key] ?? key);

    component.comingSoonWarning();

    expect(showModalSpy).toHaveBeenCalledWith({
      id: 'infoModal',
      title: 'Fake Title',
      subtitle: 'Fake Message',
      primaryBtnText: 'Confirm',
      secondaryBtnText: undefined,
      useEvents: false,
      width: '475',
    });
  });

  [true, false].forEach((showSpinnerValue) => {
    it(`should set showSpinner property based on SpinnerFacade observable: ${showSpinnerValue}`, () => {
      const spinnerFacade = TestBed.inject(SpinnerFacade) as any;
      spinnerFacade.showSpinner$ = of(showSpinnerValue);

      const fixture = TestBed.createComponent(AppComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.showSpinner).toBe(showSpinnerValue);
    });
  });

  it('should set infoModal property based on infoModal$ observable ', () => {
    const sharedApiService = TestBed.inject(SharedApiService) as any;
    const testInfoModal = { id: 'test-modal', primaryBtnText: 'OK', secondaryBtnText: 'Cancel' } as InfoModal;
    sharedApiService.infoModal$ = of(testInfoModal);

    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.infoModal).toEqual(testInfoModal);
  });

  it('should display toastMessages based on ToastMessageFacade observable', () => {
    jest.useFakeTimers();
    const toastMessageFacade = TestBed.inject(ToastMessageFacade) as any;

    jest.spyOn(toastMessageFacade, 'resetToastMessageConfig');

    toastMessageFacade.toastMessage$ = of({
      message: 'Test message',
      type: 'info',
      delay: 3000,
    });

    const fixture = TestBed.createComponent(AppComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.toastMessageConfig).toEqual({
      message: 'Test message',
      type: 'info',
      delay: 3000,
    });

    jest.advanceTimersByTime(3000);

    expect(toastMessageFacade.resetToastMessageConfig).toHaveBeenCalled();
  });

  it('should initialize subscriptions in constructor and update showLayout', () => {
    const spinnerFacade = TestBed.inject(SpinnerFacade);
    const hideSpinnerSpy = jest.spyOn(spinnerFacade, 'hideSpinner');

    routerEvents$.next(new NavigationEnd(1, '/dashboard', '/dashboard'));

    expect(component.showLayout).toBe(true);
    expect(component.selectedPath).toBe('dashboard');
    expect(hideSpinnerSpy).toHaveBeenCalled();
  });

  it('should decode token and call setUserCard(email property is an array)', () => {
    const claims = { picture: 'img.png', email: ['a@b.com'], name: 'John Doe' };
    (jwt_decode as jest.Mock).mockReturnValue(claims);
    const setUserCardSpy = jest.spyOn(component as any, 'setUserCard');

    component.ngOnInit?.();

    expect(setUserCardSpy).toHaveBeenCalledWith('img.png', 'a@b.com', 'John Doe');
  });

  it('should decode token and call setUserCard(email property is a string)', () => {
    const claims = { picture: 'img.png', email: 'a@b.com', name: 'John Doe' };
    (jwt_decode as jest.Mock).mockReturnValue(claims);
    const setUserCardSpy = jest.spyOn(component as any, 'setUserCard');

    component.ngOnInit?.();

    expect(setUserCardSpy).toHaveBeenCalledWith('img.png', 'a@b.com', 'John Doe');
  });

  it('should hide layout elements if route has hideLayoutElements true', () => {
    const route: any = {
      firstChild: null,
      snapshot: { data: { hideLayoutElements: true } },
    };
    const result = (component as any).isLayoutElementsHidden(route);
    expect(result).toBe(true);
  });

  it('should navigate on select menu', () => {
    const router = TestBed.inject(Router);

    component.onSelectMenu('home');

    expect(router.navigate).toHaveBeenCalledWith(['/', 'home']);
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

    expect(openSpy).toHaveBeenCalledWith(env.environment.myProfileUrl, '_blank');
  });

  it('should call logout and remove localStorage item on signOut', () => {
    const removeSpy = jest.spyOn(Storage.prototype, 'removeItem');

    component.onSignOutClick();

    expect(authApiStub.logout).toHaveBeenCalledWith(AdminAssistPortalRoutes.Transition);
    expect(removeSpy).toHaveBeenCalledWith('isInternalUser');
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
    const user = { picture: 'https://img.com/pic.png', email: 'test@trimble.com', name: 'John Doe' };

    (component as any).setUserCard(user.picture, user.email, user.name);

    expect(component.userCard.name).toBe('John Doe');
    expect(component.userCard.email).toBe('test@trimble.com');
    expect(component.userCard.avatarSrc).toBe(user.picture);
    expect(component.userCard.initials).toBe('John Doe');
  });

  it('should remove avatarSrc if picture contains default_profile', () => {
    const user = { picture: 'default_profile_pic.png', email: 'a@b.com', name: 'Alice Bob' };

    (component as any).setUserCard(user.picture, user.email, user.name);

    expect(component.userCard.avatarSrc).toBeUndefined();
  });

  it('should detect layout hidden when route has child with data', () => {
    const childRoute: any = {
      firstChild: null,
      snapshot: { data: { hideLayoutElements: false } },
    };
    const route: any = {
      firstChild: childRoute,
      snapshot: { data: { hideLayoutElements: true } },
    };

    const result = (component as any).isLayoutElementsHidden(route);

    expect(result).toBe(false);
  });
});
