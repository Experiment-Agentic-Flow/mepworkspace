import { ComponentFixture, fakeAsync, TestBed, tick } from "@angular/core/testing";
import { TransitionComponent } from "./transition.component";
import { ActivatedRoute, Router } from "@angular/router";
import { MepAuthenticateFacade, MepCredentialService } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { MockService } from "ng-mocks";
import { EMPTY, of, Subject } from "rxjs";
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";

describe('TransitionComponent', () => {
  let component: TransitionComponent;
  let fixture: ComponentFixture<TransitionComponent>;

  let router: Router;
  let activatedRoute: ActivatedRoute;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  //#region Unit Tests Setup

  beforeEach(async () => {
    router = MockService(Router, {
      navigate: jest.fn(),
      getCurrentNavigation: jest.fn()
    });

    activatedRoute = MockService(ActivatedRoute, {
      queryParams: EMPTY,
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      hasIdToken$: EMPTY,
      validAuthentication$: EMPTY,
      tokenRefreshSuccess$: EMPTY,
      authenticatedLogin: jest.fn(),
      authorize: jest.fn(),
      login: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [TransitionComponent],
      providers: [
        { provide: Router, useFactory: () => router },
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: MepCredentialService, useValue: {} }
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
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

    expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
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
    mepAuthenticateFacade.hasIdToken$ = of(false);

    const router = TestBed.inject(Router);
    router.getCurrentNavigation = jest.fn().mockReturnValue({
        previousNavigation: {
          finalUrl: {
            toString: () => `/${AdminAssistPortalRoutes.Login}`
          }
        }
    });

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
    expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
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
    mepAuthenticateFacade.hasIdToken$ = of(false);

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
    expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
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
    mepAuthenticateFacade.hasIdToken$ = of(false);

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
    expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
    expect(component.window.location.href).toEqual('http://localhost/curentUrl');
  });

  it('should authorize with accessToken ("accesstoken") from query params if it exists', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;
    const accesstoken = 'test-access-token';

    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(false);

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
    activatedRoute$.next({ accesstoken } as QueryParams);

    expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith(accesstoken);
    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
    expect(component.window.location.href).toEqual('http://localhost/curentUrl');
  });

  it('should authorize with accessToken ("token") from query params if it exists', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;
    const token = 'test-access-token';

    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(false);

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
    activatedRoute$.next({ token } as QueryParams);

    expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith(token);
    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
    expect(component.window.location.href).toEqual('http://localhost/curentUrl');
  });

  it('should not call authenticatedLogin in order to refresh token', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);

    mepAuthenticateFacade.hasIdToken$ = of(false);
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

  it('should call authenticatedLogin in order to refresh token and navigate to home', fakeAsync(() => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');

    mepAuthenticateFacade.hasIdToken$ = of(true);
    mepAuthenticateFacade.validAuthentication$ = of(false);
    mepAuthenticateFacade.tokenRefreshSuccess$ = of(void 0);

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

    expect(mepAuthenticateFacade.authenticatedLogin).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith([`/${AdminAssistPortalRoutes.Home}`]);
  }));

  //#endregion
});