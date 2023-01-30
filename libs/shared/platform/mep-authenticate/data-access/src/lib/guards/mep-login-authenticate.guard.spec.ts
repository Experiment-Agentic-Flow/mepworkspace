import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { MepCredentialService } from '../services/mep-credential.service';

import { MepLoginAuthenticateGuard } from './mep-login-authenticate.guard';

describe('MepLoginAuthenticateGuard', () => {
  let guard: MepLoginAuthenticateGuard;

  let mepAuthenticateFacade: Partial<MepAuthenticateFacade>;

  beforeEach(() => {
    mepAuthenticateFacade = {
      authorize: jasmine.createSpy('MepAuthenticateFacade.authorize'),
      login: jasmine.createSpy('MepAuthenticateFacade.login'),
    };

    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        MepLoginAuthenticateGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: MepCredentialService, useValue: {} },
      ],
    });
    guard = TestBed.inject(MepLoginAuthenticateGuard);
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
      expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
      expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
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
      expect(mepAuthenticateFacade.authorize).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/curentUrl');
    });

    it('should authorize with accessToken ("accesstoken") from query params if it exists', () => {
      const accesstoken = 'test-access-token';

      // Accubid Anywhere sends "accesstoken" as query param (lowercase "t"!)
      guard.canActivate({ queryParams: { accesstoken } } as any);

      expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith(accesstoken);
      expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/curentUrl');
    });

    it('should authorize with accessToken ("token") from query params if it exists', () => {
      const token = 'test-access-token';

      // Accubid Classic 15 sends "token" as query param instead of "accesstoken"
      guard.canActivate({ queryParams: { token } } as any);

      expect(mepAuthenticateFacade.authorize).toHaveBeenCalledWith(token);
      expect(mepAuthenticateFacade.login).not.toHaveBeenCalled();
      expect(guard.window.location.href).toEqual('http://localhost/curentUrl');
    });
  });
});
