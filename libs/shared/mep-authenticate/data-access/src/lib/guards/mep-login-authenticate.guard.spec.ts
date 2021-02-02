import { APP_BASE_HREF } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { MepCredentialService } from '../services/mep-credential.service';

import { MepLoginAuthenticateGuard } from './mep-login-authenticate.guard';

describe('MepLoginAuthenticateGuard', () => {
  let guard: MepLoginAuthenticateGuard;

  beforeEach(() => {
    const mepAuthenticateFacadeStub = <any>{
      login() {},
    };
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        MepLoginAuthenticateGuard,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: MepCredentialService, useValue: {} },
      ],
    });
    guard = TestBed.inject(MepLoginAuthenticateGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  describe('canActivate', () => {
    it('should go to the tpass login if code undefined', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      mepCredentialService.tpassUrl = 'tpassUrl/';
      mepCredentialService.redirectUrl = 'redirectUrl/';
      mepCredentialService.clientIdQ = 'clientIdQ/';
      mepCredentialService.consumerKey = 'consumerKey';
      mepCredentialService.productId = 'productId';
      guard.window = <any>{
        location: {
          _href: '',
          get href() {
            return this._href;
          },
          set href(value: string) {
            this._href = value;
          },
        },
      };
      guard.canActivate(<any>{ queryParams: {} });

      expect(guard.window.location.href).toEqual('tpassUrl/redirectUrl/clientIdQ/consumerKey');
    });

    it('should verify the code and productId are valid if code is from query params', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      mepCredentialService.tpassUrl = 'tpassUrl/';
      mepCredentialService.redirectUrl = 'redirectUrl/';
      mepCredentialService.clientIdQ = 'clientIdQ/';
      mepCredentialService.consumerKey = 'consumerKey';
      mepCredentialService.productId = 'productId';
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      spyOn(mepAuthenticateFacade, 'login');

      guard.canActivate(<any>{ queryParams: { code: 'code' } });

      expect(mepAuthenticateFacade.login).toHaveBeenCalledWith('code', 'productId');
    });
  });
});
