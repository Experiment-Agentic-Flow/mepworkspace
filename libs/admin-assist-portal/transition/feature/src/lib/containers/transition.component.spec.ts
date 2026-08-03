import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TransitionComponent } from './transition.component';
import { ActivatedRoute, Navigation, Router } from '@angular/router';
import { MepAuthenticateFacade, MepCredentialService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection, signal } from '@angular/core';
import { StateService } from '../application-services/state.service';
import { UserProfile } from '@hcworkspace/admin-assist-portal/app';

describe('TransitionComponent', () => {
  let component: TransitionComponent;
  let fixture: ComponentFixture<TransitionComponent>;

  let router: Router;
  let stateService: StateService;
  let activatedRoute: ActivatedRoute;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  //#region Unit Tests Setup

  beforeEach(async () => {
    router = MockService(Router, {
      navigate: jest.fn(),
      currentNavigation: signal(null),
    });

    stateService = MockService(StateService, {
      userProfile$: EMPTY,
      getUserProfile: jest.fn(),
    });

    activatedRoute = MockService(ActivatedRoute, {
      queryParams: EMPTY,
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      token$: EMPTY,
      validAuthentication$: EMPTY,
      tokenRefreshSuccess$: EMPTY,
      authenticatedLogin: jest.fn(),
      login: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [TransitionComponent],
      providers: [
        { provide: Router, useFactory: () => router },
        { provide: StateService, useFactory: () => stateService },
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: MepCredentialService, useValue: {} },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
    mepAuthenticateFacade.token$ = of('fake-token');
  });

  function createComponent() {
    fixture = TestBed.createComponent(TransitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  type QueryParams = { code: any; accesstoken: any; token: any };

  //#endregion

  //#region Tests

  it('should not add identity provider if tpass url is undefined', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);

    mepCredentialService.tpaasUrl = undefined;
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

    mepAuthenticateFacade.hasIdToken$ = of(true);

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl/?automation=true',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
    activatedRoute$.next({} as QueryParams);

    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
  });

  it('should go to the tpass login if code undefined and the previous route is login page', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);
    mepCredentialService.tpaasUrl = 'tpaasUrl/';
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of(undefined);

    const router = TestBed.inject(Router);

    jest.spyOn(router, 'currentNavigation').mockImplementation(
      signal({
        previousNavigation: {
          finalUrl: {
            toString: () => `/${AdminAssistPortalRoutes.Login}`,
          },
        },
      } as Navigation)
    );

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
    activatedRoute$.next({} as QueryParams);

    expect(component.window.location.href).toEqual('tpaasUrl/redirectUrl/clientIdQ/consumerKey');
    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
  });

  it('should use the right tpass login for automation', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);
    mepCredentialService.tpaasUrl = 'tpaasUrl/?scope=o&';
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of(undefined);

    const router = TestBed.inject(Router);

    jest.spyOn(router, 'currentNavigation').mockImplementation(
      signal({
        previousNavigation: {
          finalUrl: {
            toString: () => `/${AdminAssistPortalRoutes.Login}`,
          },
        },
      } as Navigation)
    );

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl?automation=true',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
    activatedRoute$.next({} as QueryParams);

    expect(component.window.location.href).toEqual(
      'tpaasUrl/?identity_provider=trimble_automation&scope=o&redirectUrl/clientIdQ/consumerKey'
    );
    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
  });

  it('should go to the login page if code undefined', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);
    mepCredentialService.tpaasUrl = 'tpaasUrl/';
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of(undefined);

    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
    activatedRoute$.next({} as QueryParams);

    expect(navigateSpy).toHaveBeenCalledWith([`/${AdminAssistPortalRoutes.Login}`]);
    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
  });

  it('should verify the code and productId are valid if code is from query params', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);
    mepCredentialService.tpaasUrl = 'tpaasUrl/';
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.token$ = of(undefined);

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };
    activatedRoute$.next({ code: 'code' } as QueryParams);

    expect(mepAuthenticateFacade.login).toHaveBeenCalledWith('code', 'productId');
    expect(component.window.location.href).toEqual('http://localhost/curentUrl');
  });

  it('should not call authenticatedLogin in order to refresh token', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);

    mepAuthenticateFacade.validAuthentication$ = of(true);

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl/?automation=true',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };

    expect(mepAuthenticateFacade.authenticatedLogin).not.toHaveBeenCalled();
  });

  it('should call authenticatedLogin in order to refresh token and navigate to home page if user is an internal one', fakeAsync(() => {
    const stateService = TestBed.inject(StateService);
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const router = TestBed.inject(Router);

    const navigateSpy = jest.spyOn(router, 'navigate');
    const getUserProfileSpy = jest.spyOn(stateService, 'getUserProfile');

    mepAuthenticateFacade.validAuthentication$ = of(false);
    mepAuthenticateFacade.tokenRefreshSuccess$ = of(void true);
    stateService.userProfile$ = of({
      firstName: 'Dancu',
      lastName: 'Vlad',
      emailAddress: 'dancu.vlad@example.com',
      userId: 1,
    } as UserProfile);

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl/?automation=true',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };

    tick(100);

    expect(getUserProfileSpy).toHaveBeenCalled();
    expect(mepAuthenticateFacade.authenticatedLogin).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith([`/${AdminAssistPortalRoutes.Home}`]);
  }));

  it('should navigate to home page if the token didn\'t expire', fakeAsync(() => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const router = TestBed.inject(Router);

    const navigateSpy = jest.spyOn(router, 'navigate');

    mepAuthenticateFacade.validAuthentication$ = of(true);

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl/?automation=true',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };

    tick(100);

    expect(navigateSpy).toHaveBeenCalledWith([`/${AdminAssistPortalRoutes.Home}`]);
  }));

  it('should call authenticatedLogin in order to refresh token and navigate to login page if user is not an internal one', fakeAsync(() => {
    const stateService = TestBed.inject(StateService);
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const router = TestBed.inject(Router);

    const navigateSpy = jest.spyOn(router, 'navigate');
    const getUserProfileSpy = jest.spyOn(stateService, 'getUserProfile');

    mepAuthenticateFacade.validAuthentication$ = of(false);
    mepAuthenticateFacade.tokenRefreshSuccess$ = of(void true);
    stateService.userProfile$ = of(undefined);

    createComponent().window = <any>{
      location: {
        _href: 'http://localhost/curentUrl/?automation=true',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };

    tick(100);

    expect(getUserProfileSpy).toHaveBeenCalled();
    expect(mepAuthenticateFacade.authenticatedLogin).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith([`/${AdminAssistPortalRoutes.Login}`]);
  }));

  //#endregion
});
