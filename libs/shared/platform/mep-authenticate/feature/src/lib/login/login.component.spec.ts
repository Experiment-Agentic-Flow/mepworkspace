import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MepAuthenticateFacade, MepCredentialService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  let activatedRoute: ActivatedRoute;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(async () => {
    activatedRoute = MockService(ActivatedRoute, {
      queryParams: EMPTY,
    });

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      authorize: jest.fn(),
      login: jest.fn(),
    });

    await TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: MepCredentialService, useValue: {} },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  type QueryParams = { code: any; accesstoken: any; token: any };

  it('should go to the tpass login without capcha if automation request', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);
    mepCredentialService.tpaasUrl = 'tpaasUrl/?scope=o&';
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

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

    expect(component.window.location.href).toEqual(
      'tpaasUrl/?identity_provider=trimble_automation&scope=o&redirectUrl/clientIdQ/consumerKey'
    );
    expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
  });

  it('should not add identity provider if tpass url is undefined', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);

    mepCredentialService.tpaasUrl = undefined;
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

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

  it('should go to the tpass login if code undefined', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);
    mepCredentialService.tpaasUrl = 'tpaasUrl/';
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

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

  it('should verify the code and productId are valid if code is from query params', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;

    const mepCredentialService = TestBed.inject(MepCredentialService);
    mepCredentialService.tpaasUrl = 'tpaasUrl/';
    mepCredentialService.redirectUrl = 'redirectUrl/';
    mepCredentialService.clientIdQ = 'clientIdQ/';
    mepCredentialService.consumerKey = 'consumerKey';
    mepCredentialService.productId = 'productId';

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
    // Accubid Anywhere sends "accesstoken" as query param (lowercase "t"!)
    activatedRoute$.next({ accesstoken } as QueryParams);

    expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith(accesstoken);
    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
    expect(component.window.location.href).toEqual('http://localhost/curentUrl');
  });

  it('should authorize with accessToken ("token") from query params if it exists', () => {
    const activatedRoute$ = new Subject<QueryParams>();
    activatedRoute.queryParams = activatedRoute$;
    const token = 'test-access-token';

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
    // Accubid Classic 15 sends "token" as query param instead of "accesstoken"
    activatedRoute$.next({ token } as QueryParams);

    expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith(token);
    expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
    expect(component.window.location.href).toEqual('http://localhost/curentUrl');
  });
});
