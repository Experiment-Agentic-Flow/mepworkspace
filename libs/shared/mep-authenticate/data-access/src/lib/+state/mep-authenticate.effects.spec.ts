import { TestBed } from '@angular/core/testing';
import { DataPersistence } from '@nrwl/angular';
import { Observable, of } from 'rxjs';
import { MepAuthenticateEffects } from './mep-authenticate.effects';
import { EffectsModule } from '@ngrx/effects';
import { provideMockStore } from '@ngrx/store/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NxModule } from '@nrwl/angular';
import { provideMockActions } from '@ngrx/effects/testing';
import {
  Logout,
  GetSession,
  Login,
  SetToken,
  LoginIsValid,
  GetSessionError,
  Authorize,
} from './mep-authenticate.actions';
import { CookieService } from 'ngx-cookie-service';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { cold, hot } from 'jasmine-marbles';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { MepCredentialService } from '../services/mep-credential.service';
import { SessionToken } from '../models/session-token.model';
import { SessionResponse } from '../models/session-response.model';
import { TokenParserService } from '../services/token-parser.service';

describe('MepAuthenticateEffects', () => {
  let actions$: Observable<any>;

  const initialState = {
    auth: {
      token: {
        uuid: 'abc',
        email: 'email',
        name: 'name',
      },
    },
    license: {
      license: {
        productSku: 'sku',
      },
    },
    customer: {
      customer: {
        accountId: '123',
        accountName: 'accname',
        sku: 'sku',
      },
    },
    applicationSettings: {
      companySettings: {
        region: 'UK',
        industry: 'Mechanical',
      },
    },
  };

  const aptrinsicStub = <any>{
    aptrinsicIdentify() {},
  };

  let tokenParserService: Partial<TokenParserService>;

  beforeEach(() => {
    tokenParserService = {
      buildSessionToken: jasmine.createSpy('TokenParserService.buildSessionToken'),
    };

    const mepCredentialServiceStub = <any>{
      logout() {},
      getSession() {},
      isSessionValid() {},
      loginAuthViaTpass() {},
    };

    const router: Router = <any>{
      navigate() {},
    };

    const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
      validAuthentication$: of(),
      setToken() {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, NxModule.forRoot(), EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        MepAuthenticateEffects,
        DataPersistence,
        provideMockStore({ initialState }),
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => mepCredentialServiceStub },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        { provide: CookieService, useValue: {} },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('authLogout$', () => {
    it('should log out', () => {
      actions$ = of(new Logout('payload'));
      const credServiceStub = TestBed.inject(MepCredentialService);
      const logoutSpy = spyOn(credServiceStub, 'logout').and.callFake(() => of(true));
      const emissions = [];

      const authEffects = TestBed.inject(MepAuthenticateEffects);
      authEffects.authLogout$.subscribe((x) => {
        emissions.push(x);
      });

      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  describe('getSession$', () => {
    it('should get a sessions', () => {
      actions$ = of(new GetSession());
      const credServiceStub = TestBed.inject(MepCredentialService);
      const isSessionValidSpy = spyOn(credServiceStub, 'isSessionValid').and.callFake(() => of(<SessionToken>{}));
      const emissions = [];

      const authEffects = TestBed.inject(MepAuthenticateEffects);
      authEffects.getSession$.subscribe((x) => {
        emissions.push(x);
      });

      expect(isSessionValidSpy).toHaveBeenCalled();
    });

    it('should dispath an appropriate action when throws an error', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      spyOn(mepCredentialService, 'isSessionValid').and.throwError(<any>{});
      const mepAuthenticateEffects = TestBed.inject(MepAuthenticateEffects);

      actions$ = hot('a', { a: new GetSession() });

      expect(mepAuthenticateEffects.getSession$).toBeObservable(hot('a', { a: new GetSessionError(<any>{}) }));
    });
  });

  describe('authorize$ (Authorize action)', () => {
    it('should dispatch SetToken if session response is truthy', () => {
      const accessToken = 'test-access-token';
      const sessionResponse = { accessToken } as SessionResponse;

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'getSession').and.returnValue(of(sessionResponse));

      const sessionToken = { accessToken, name: 'Jane Doe' } as SessionToken;
      (tokenParserService.buildSessionToken as jasmine.Spy).and.callFake(() => sessionToken);

      actions$ = hot('a', { a: new Authorize(accessToken) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.authorize$).toBeObservable(hot('a', { a: new SetToken(sessionToken) }));
      expect(credServiceStub.getSession).toHaveBeenCalledWith(accessToken);
      expect(tokenParserService.buildSessionToken).toHaveBeenCalledWith(sessionResponse);
    });

    it('should NOT dispatch anything if session response is falsy', () => {
      const accessToken = 'test-access-token';

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'getSession').and.returnValue(of(null));

      actions$ = hot('a', { a: new Authorize(accessToken) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.authorize$).toBeObservable(cold('-'));
      expect(credServiceStub.getSession).toHaveBeenCalledWith(accessToken);
      expect(tokenParserService.buildSessionToken).not.toHaveBeenCalled();
    });
  });

  describe('login$ (Login action)', () => {
    it('should dispatch SetToken action when the Login action is dispatched if no valid token is available', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.validAuthentication$ = of(false);

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'loginAuthViaTpass').and.returnValue(of(<SessionToken>{}));

      actions$ = hot('a', { a: new Login(<any>{}, <any>{}) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.login$).toBeObservable(hot('a', { a: new SetToken(<SessionToken>{}) }));
    });

    it('should dispatch LoginIsValid action when validAuthentication is true', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.validAuthentication$ = of(true);

      actions$ = hot('a', { a: new Login(<any>{}, <any>{}) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.login$).toBeObservable(hot('a', { a: new LoginIsValid() }));
    });
  });
});
