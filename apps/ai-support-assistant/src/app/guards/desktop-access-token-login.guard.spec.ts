import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { DesktopAccessTokenLoginGuard } from './desktop-access-token-login.guard';
import { MepAuthenticateFacade, MepCredentialService, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('DesktopAccessTokenLoginGuard', () => {
  let guard: DesktopAccessTokenLoginGuard;

  let mepAuthenticateFacade: Partial<MepAuthenticateFacade>;

  beforeEach(() => {
    mepAuthenticateFacade = {
      authorize: jest.fn().mockReturnValue('authorize'),
      setToken: jest.fn().mockReturnValue('setToken'),
      login: jest.fn().mockReturnValue('login'),
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        DesktopAccessTokenLoginGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: MepCredentialService, useValue: {} },
      ],
    });
    guard = TestBed.inject(DesktopAccessTokenLoginGuard);
    guard.window = <any>{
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
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should go to the tpass login without capcha if automation request', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      guard.window = <any>{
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
      mepCredentialService.tpaasUrl = 'tpaasUrl/?scope=o&';
      mepCredentialService.redirectUrl = 'redirectUrl/';
      mepCredentialService.clientIdQ = 'clientIdQ/';
      mepCredentialService.consumerKey = 'consumerKey';
      mepCredentialService.productId = 'productId';
      guard.canActivate(<any>{ queryParams: {} });

      expect(guard.window.location.href).toEqual(
        'tpaasUrl/?identity_provider=trimble_automation&scope=o&redirectUrl/clientIdQ/consumerKey'
      );
      expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
      expect(mepAuthenticateFacade.setToken).not.toHaveBeenCalled();
      expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
    });

    it('should not add identity provider if tpass url is undefined', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      guard.window = <any>{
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
      mepCredentialService.tpaasUrl = undefined;
      mepCredentialService.redirectUrl = 'redirectUrl/';
      mepCredentialService.clientIdQ = 'clientIdQ/';
      mepCredentialService.consumerKey = 'consumerKey';
      mepCredentialService.productId = 'productId';
      guard.canActivate(<any>{ queryParams: {} });

      expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
      expect(mepAuthenticateFacade.setToken).not.toHaveBeenCalled();
      expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
    });

    it('should go to the tpass login if code undefined', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      mepCredentialService.tpaasUrl = 'tpaasUrl/';
      mepCredentialService.redirectUrl = 'redirectUrl/';
      mepCredentialService.clientIdQ = 'clientIdQ/';
      mepCredentialService.consumerKey = 'consumerKey';
      mepCredentialService.productId = 'productId';
      guard.canActivate(<any>{ queryParams: {} });

      expect(guard.window.location.href).toEqual('tpaasUrl/redirectUrl/clientIdQ/consumerKey');
      expect(mepAuthenticateFacade.setToken).not.toHaveBeenCalled();
      expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
      expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
    });

    it('should verify the code and productId are valid if code is from query params', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      mepCredentialService.tpaasUrl = 'tpaasUrl/';
      mepCredentialService.redirectUrl = 'redirectUrl/';
      mepCredentialService.clientIdQ = 'clientIdQ/';
      mepCredentialService.consumerKey = 'consumerKey';
      mepCredentialService.productId = 'productId';

      guard.canActivate(<any>{ queryParams: { code: 'code' } });

      expect(mepAuthenticateFacade.login).toHaveBeenCalledWith('code', 'productId');
      expect(mepAuthenticateFacade.setToken).not.toHaveBeenCalled();
      expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/curentUrl');
    });

    it('should activate with accessToken ("accesstoken") from query params if it exists', () => {
      const accesstoken = 'test-access-token';

      // Accubid Anywhere sends "accesstoken" as query param (lowercase "t"!)
      guard.canActivate({ queryParams: { accesstoken } } as any);

      const sessionToken : SessionToken = {
        accessToken: accesstoken,
        uuid: '',
        expires: '',
        name: '',
        email: '',
        roles: [],
        jwt: ''
      };
      expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith(accesstoken);
      expect(mepAuthenticateFacade.setToken).toHaveBeenCalledWith(sessionToken);
      expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/curentUrl');
    });

    it('should activate with accessToken ("token") from query params if it exists', () => {
      const token = 'test-access-token';

      guard.canActivate({ queryParams: { token } } as any);

      const sessionToken : SessionToken = {
        accessToken: token,
        uuid: '',
        expires: '',
        name: '',
        email: '',
        roles: [],
        jwt: ''
      };
      expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith(token);
      expect(mepAuthenticateFacade.setToken).toHaveBeenCalledWith(sessionToken);
      expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/curentUrl');
    });
  });
});
