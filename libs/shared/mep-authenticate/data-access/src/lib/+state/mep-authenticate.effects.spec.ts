import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DataPersistence } from '@nrwl/angular';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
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
  UpdateAccessToken,
  TokenRefreshFailed,
  TokenRefreshSuccess,
} from './mep-authenticate.actions';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { cold, hot } from 'jasmine-marbles';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { MepCredentialService } from '../services/mep-credential.service';
import { SessionToken } from '../models/session-token.model';
import { SessionResponse } from '../models/session-response.model';
import { TokenParserService } from '../services/token-parser.service';
import { catchError } from 'rxjs/operators';
import { MockService } from 'ng-mocks';

describe('MepAuthenticateEffects', () => {
  let actions$: Observable<any> | ReplaySubject<any>;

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

    const mepAuthenticateFacadeStub: MepAuthenticateFacade = <any>{
      validAuthentication$: of(),
      setToken() {},
      sessionToken$: of({}),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, NxModule.forRoot(), EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        MepAuthenticateEffects,
        DataPersistence,
        provideMockStore({ initialState }),
        { provide: MepCredentialService, useFactory: () => MockService(MepCredentialService) },
        { provide: TokenParserService, useFactory: () => tokenParserService },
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

  describe('updateAccessToken$', () => {
    it('should dispatch TokenRefreshSuccess if session response is truthy', () => {
      const expiredToken ={
        accessToken: 'old-access-token',
      } as SessionToken;
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(expiredToken);

      const accessToken = 'test-access-token';
      const sessionResponse = { accessToken } as SessionResponse;

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'refreshAuthorizationSession').and.returnValue(of(sessionResponse));

      const refreshedToken = { accessToken, name: 'Jane Doe' } as SessionToken;
      (tokenParserService.buildSessionToken as jasmine.Spy).and.callFake(() => refreshedToken);

      actions$ = hot('a', { a: new UpdateAccessToken(accessToken) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.updateAccessToken$).toBeObservable(hot('a', { a: new TokenRefreshSuccess({ refreshedToken, expiredToken }) }));
      expect(credServiceStub.refreshAuthorizationSession).toHaveBeenCalledWith(accessToken, expiredToken.accessToken);
      expect(tokenParserService.buildSessionToken).toHaveBeenCalledWith(sessionResponse);
    });

    it('should NOT dispatch anything if session response is falsy', () => {
      const expiredToken ={
        accessToken: 'old-access-token',
      } as SessionToken;
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(expiredToken);

      const accessToken = 'test-access-token';

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'refreshAuthorizationSession').and.returnValue(of(null));

      actions$ = hot('a', { a: new UpdateAccessToken(accessToken) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.updateAccessToken$).toBeObservable(cold('-'));
      expect(credServiceStub.refreshAuthorizationSession).toHaveBeenCalledWith(accessToken, expiredToken.accessToken);
      expect(tokenParserService.buildSessionToken).not.toHaveBeenCalled();
    });
  });

  describe('login$ (Login action)', () => {
    it('should dispatch SetToken action when the Login action is dispatched if no valid token is available', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.validAuthentication$ = of(false);

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'loginAuthViaTpaas').and.returnValue(of(<SessionToken>{}));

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

  describe('automaticTokenRefresh$', () => {
    it('should ONLY refresh the access token when the time to expiry falls below the threshold of 5 minutes', fakeAsync(() => {
      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jasmine
        .createSpy('refreshToken')
        .and.returnValue(of({ idToken: 'refreshed-token' }));

      const expiryAboveThreshold = new Date();
      expiryAboveThreshold.setMinutes(expiryAboveThreshold.getMinutes() + 15);
      actions$ = of(new SetToken(<any>{ idToken: 'token', expires: expiryAboveThreshold.toISOString() }));

      const subject = TestBed.inject(MepAuthenticateEffects);
      const results = [];
      subject.automaticTokenRefresh$.subscribe((action) => results.push(action));
      tick(5 * 60 * 1000);

      expect(results.length).toEqual(0);

      tick(15 * 60 * 1000);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(
        new TokenRefreshSuccess(<any>{
          refreshedToken: { idToken: 'refreshed-token' },
          expiredToken: { idToken: 'token', expires: expiryAboveThreshold.toISOString() },
        })
      );
    }));

    it('should continue to monitor tokens for expiry after a token refresh occurs', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jasmine
        .createSpy('refreshToken')
        .and.returnValue(of({ expires: 'expiry-date' }));

      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4); // 4 minutes from current time will fall below the 5 minute threshold
      actionsSubject.next(new SetToken(<any>{ idToken: 'inital-token', expires: expiryBelowThreshold.toISOString() })); // inital token at bootstrap
      tick(1);
      actionsSubject.next(
        new TokenRefreshSuccess(<any>{
          refreshedToken: { idToken: 'refreshed-token', expires: expiryBelowThreshold.toISOString() },
        })
      );
      tick(1);

      expect(credentialsService.refreshToken).toHaveBeenCalledTimes(2);
    }));

    it('should retry the token refresh on failure for up to 5 times with a delay between attempts', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      let refreshAttempts = 0;
      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jasmine.createSpy('refreshToken').and.callFake(() => {
        return throwError('token-refresh-failed').pipe(
          catchError((err) => {
            refreshAttempts++;
            return throwError(err);
          })
        );
      });

      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      actionsSubject.next(new SetToken(<any>{ idToken: 'token-a', expires: expiryBelowThreshold.toISOString() }));
      const oneMin = 1 * 60 * 1000;
      tick(oneMin);
      expect(refreshAttempts).toEqual(2);
      tick(oneMin);
      expect(refreshAttempts).toEqual(3);
      tick(oneMin);
      expect(refreshAttempts).toEqual(4);
      tick(oneMin);
      expect(refreshAttempts).toEqual(5);
      tick(oneMin);
      expect(refreshAttempts).toEqual(5);
    }));

    it('should dispatch a token refresh failure action', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jasmine.createSpy('refreshToken').and.callFake(() => {
        return throwError('token-refresh-failed');
      });

      const results = [];
      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe((action) => results.push(action));

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      actionsSubject.next(new SetToken(<any>{ idToken: 'token-a', expires: expiryBelowThreshold.toISOString() }));
      tick(6 * 60 * 1000);

      expect(results[0]).toEqual(
        new TokenRefreshFailed(<any>{ idToken: 'token-a', expires: expiryBelowThreshold.toISOString() })
      );
    }));

    it('should dispatch a token refresh success action containing both the refreshed and expired token', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jasmine
        .createSpy('refreshToken')
        .and.returnValue(of({ idToken: 'refreshed-token', expires: 'expiry-date' }));

      const results = [];
      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe((action) => results.push(action));

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      actionsSubject.next(
        new SetToken(<any>{ idToken: 'expiring-token', expires: expiryBelowThreshold.toISOString() })
      );
      tick(6 * 60 * 1000);

      expect(results[0]).toEqual(
        new TokenRefreshSuccess(<any>{
          refreshedToken: { idToken: 'refreshed-token', expires: 'expiry-date' },
          expiredToken: { idToken: 'expiring-token', expires: expiryBelowThreshold.toISOString() },
        })
      );
    }));

    it('should NOT refresh the access token when it has been generated externally', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jasmine.createSpy('refreshToken').and.returnValue(of({}));

      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      const externalToken = <any>{ expires: expiryBelowThreshold.toISOString() }; // token without idToken property indicates external.
      actionsSubject.next(new SetToken(externalToken));
      tick(1);

      expect(credentialsService.refreshToken).not.toHaveBeenCalled();
    }));
  });
});
