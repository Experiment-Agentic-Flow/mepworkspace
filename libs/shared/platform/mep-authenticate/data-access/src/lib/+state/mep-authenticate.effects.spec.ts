import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SessionResponse } from '../models/session-response.model';
import { SessionToken } from '../models/session-token.model';
import { MepCredentialService } from '../services/mep-credential.service';
import { TokenParserService } from '../services/token-parser.service';
import * as MepAuthenticateActionTypes from './mep-authenticate.actions';
import { MepAuthenticateEffects } from './mep-authenticate.effects';
import { MepAuthenticateFacade } from './mep-authenticate.facade';

describe('MepAuthenticateEffects', () => {
  let actions$: Observable<any> | ReplaySubject<any>;

  const router: Router = {
    navigate: () => {},
  } as any;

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

  const mepCredentialService = {
    get logoutUrl() {
      return '';
    },
    get redirectUrl() {
      return '';
    },
    loginAuthViaTpaas: () => {},
    isSessionValid: () => {},
    refreshAuthorizationSession: () => {},
    getSession: () => {},
    logout: () => {},
    deleteSession: () => {},
  };

  let tokenParserService: Partial<TokenParserService>;

  beforeEach(() => {
    tokenParserService = {
      buildSessionToken: jasmine.createSpy('TokenParserService.buildSessionToken'),
    };

    const mepAuthenticateFacadeStub: MepAuthenticateFacade = {
      validAuthentication$: of(),
      setToken: () => {},
      sessionToken$: of({}),
    } as any;

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        EffectsModule.forRoot([]), 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [
        MepAuthenticateEffects,
        provideMockStore({ initialState }),
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => mepCredentialService },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  describe('navigateToLogout$', () => {
    it(`should navigate to 'logout' page`, () => {
      actions$ = of(new MepAuthenticateActionTypes.Logout());

      const authenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      authenticateFacade.sessionToken$ = of({ uuid: 'uuid' } as any);

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const authEffects = TestBed.inject(MepAuthenticateEffects);

      const emits = [];
      authEffects.navigateToLogout$.subscribe((x) => {
        emits.push(x);
      });

      expect(emits[0]).toEqual(new MepAuthenticateActionTypes.LogoutProcessing('uuid'));
      expect(routerSpy).toHaveBeenCalled();
    });
  });

  describe('authLogout$', () => {
    it('should log out', () => {
      actions$ = of(new MepAuthenticateActionTypes.LogoutProcessing('payload'));
      const credServiceStub = TestBed.inject(MepCredentialService);
      const logoutSpy = spyOn(credServiceStub, 'logout').and.callFake(() => of(true));
      const emissions = [];

      const authEffects = TestBed.inject(MepAuthenticateEffects);
      authEffects.authLogout$.subscribe((x) => {
        emissions.push(x);
      });

      expect(emissions.length).toEqual(3);
      expect(emissions[0]).toEqual(new MepAuthenticateActionTypes.DeleteLicense());
      expect(emissions[1]).toEqual(new MepAuthenticateActionTypes.ClearToken());
      expect(emissions[2]).toEqual(new MepAuthenticateActionTypes.LogoutSuccess({} as SessionToken));
      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  describe('Redirects', () => {
    it('should redirect to the logout page when LogoutSuccess action is dispatched', (done) => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(false);
      mepAuthenticateFacade.sessionToken$ = of({ uuid: 'uuid' } as any);

      const credentialsServiceStub = TestBed.inject(MepCredentialService);
      spyOnProperty(credentialsServiceStub, 'logoutUrl').and.returnValue('logout-url');
      spyOnProperty(credentialsServiceStub, 'redirectUrl').and.returnValue('redirect_uri');

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(MepAuthenticateEffects);

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.LogoutSuccess({} as any) });

      const emissions = [];
      subject.loggedOut$.subscribe((result) => {
        emissions.push(result);
        done();
      });
      getTestScheduler().flush();

      expect(routerSpy).toHaveBeenCalledWith([
        'externalRedirect',
        { externalUrl: 'logout-url?id_token_hint=undefined&post_logout_redirect_uri=redirect_uri' },
      ]);
      expect(emissions[0]).toEqual([new MepAuthenticateActionTypes.LogoutSuccess({} as any), false]);
    });
  });

  describe('getSession$', () => {
    it('should get a sessions', () => {
      actions$ = of(new MepAuthenticateActionTypes.GetSession());
      const credServiceStub = TestBed.inject(MepCredentialService);
      const isSessionValidSpy = spyOn(credServiceStub, 'isSessionValid').and.callFake(() => of({} as SessionToken));
      const emissions = [];

      const authEffects = TestBed.inject(MepAuthenticateEffects);
      authEffects.getSession$.subscribe((x) => {
        emissions.push(x);
      });

      expect(emissions[0]).toEqual(new MepAuthenticateActionTypes.SessionAcquired());
      expect(isSessionValidSpy).toHaveBeenCalled();
    });

    it('should dispath an appropriate action when throws an error', () => {
      const mepCredentialService = TestBed.inject(MepCredentialService);
      spyOn(mepCredentialService, 'isSessionValid').and.throwError({} as any);
      const mepAuthenticateEffects = TestBed.inject(MepAuthenticateEffects);

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.GetSession() });

      expect(mepAuthenticateEffects.getSession$).toBeObservable(
        hot('a', { a: new MepAuthenticateActionTypes.GetSessionError({} as any) })
      );
    });
  });

  describe('deleteSession$', () => {
    it('should call deleteSession() and dispatch the action SessionDeleted', () => {
      const token = {
        accessToken: 'access-token',
      } as SessionToken;
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(token);      

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'deleteSession').and.returnValue(of(true));

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.DeleteSession() });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.deleteSession$).toBeObservable(
        hot('a', { a: new MepAuthenticateActionTypes.SessionDeleted() })
      );
      expect(credServiceStub.deleteSession);      
    });

    it('should dispath an appropriate action when throws an error', () => {
      const token = {
        accessToken: 'access-token',
      } as SessionToken;
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(token);      

      const mepCredentialService = TestBed.inject(MepCredentialService);
      spyOn(mepCredentialService, 'deleteSession').and.returnValue(throwError(''));
      const subject = TestBed.inject(MepAuthenticateEffects);
      
      actions$ = hot('a', { a: new MepAuthenticateActionTypes.DeleteSession() });

      expect(subject.deleteSession$).toBeObservable(
        hot('a', { a: new MepAuthenticateActionTypes.DeleteSessionError() })
      );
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

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.Authorize(accessToken) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.authorize$).toBeObservable(hot('a', { a: new MepAuthenticateActionTypes.SetToken(sessionToken) }));
      expect(credServiceStub.getSession).toHaveBeenCalledWith(accessToken);
      expect(tokenParserService.buildSessionToken).toHaveBeenCalledWith(sessionResponse);
    });

    it('should NOT dispatch anything if session response is falsy', () => {
      const accessToken = 'test-access-token';

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'getSession').and.returnValue(of(null));

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.Authorize(accessToken) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.authorize$).toBeObservable(cold('-'));
      expect(credServiceStub.getSession).toHaveBeenCalledWith(accessToken);
      expect(tokenParserService.buildSessionToken).not.toHaveBeenCalled();
    });
  });

  describe('updateAccessToken$', () => {
    it('should dispatch TokenRefreshSuccess if session response is truthy', () => {
      const expiredToken = {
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

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.UpdateAccessToken(accessToken) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.updateAccessToken$).toBeObservable(
        hot('a', { a: new MepAuthenticateActionTypes.TokenRefreshSuccess({ refreshedToken, expiredToken }) })
      );
      expect(credServiceStub.refreshAuthorizationSession).toHaveBeenCalledWith(accessToken, expiredToken.accessToken);
      expect(tokenParserService.buildSessionToken).toHaveBeenCalledWith(sessionResponse);
    });

    it('should NOT dispatch anything if session response is falsy', () => {
      const expiredToken = {
        accessToken: 'old-access-token',
      } as SessionToken;
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(expiredToken);

      const accessToken = 'test-access-token';

      const credServiceStub = TestBed.inject(MepCredentialService);
      spyOn(credServiceStub, 'refreshAuthorizationSession').and.returnValue(of(null));

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.UpdateAccessToken(accessToken) });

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
      spyOn(credServiceStub, 'loginAuthViaTpaas').and.returnValue(of({} as SessionToken));

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.Login({} as any, {} as any) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.login$).toBeObservable(
        hot('a', { a: new MepAuthenticateActionTypes.SetToken({} as SessionToken) })
      );
    });

    it('should dispatch LoginIsValid action when validAuthentication is true', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.validAuthentication$ = of(true);

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.Login({} as any, {} as any) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.login$).toBeObservable(hot('a', { a: new MepAuthenticateActionTypes.LoginIsValid() }));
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
      actions$ = of(
        new MepAuthenticateActionTypes.SetToken({
          idToken: 'token',
          expires: expiryAboveThreshold.toISOString(),
        } as any)
      );

      const subject = TestBed.inject(MepAuthenticateEffects);
      const results = [];
      subject.automaticTokenRefresh$.subscribe((action) => results.push(action));
      tick(5 * 60 * 1000);

      expect(results.length).toEqual(0);

      tick(15 * 60 * 1000);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(
        new MepAuthenticateActionTypes.TokenRefreshSuccess({
          refreshedToken: { idToken: 'refreshed-token' },
          expiredToken: { idToken: 'token', expires: expiryAboveThreshold.toISOString() },
        } as any)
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
      actionsSubject.next(
        new MepAuthenticateActionTypes.SetToken({
          idToken: 'inital-token',
          expires: expiryBelowThreshold.toISOString(),
        } as any)
      ); // inital token at bootstrap
      tick(1);
      actionsSubject.next(
        new MepAuthenticateActionTypes.TokenRefreshSuccess({
          refreshedToken: { idToken: 'refreshed-token', expires: expiryBelowThreshold.toISOString() },
        } as any)
      );
      tick(1);

      expect(credentialsService.refreshToken).toHaveBeenCalledTimes(2);
    }));

    it('should retry the token refresh on failure for up to 5 times with a delay between attempts', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      let refreshAttempts = 0;
      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jasmine.createSpy('refreshToken').and.callFake(() =>
        throwError('token-refresh-failed').pipe(
          catchError((err) => {
            refreshAttempts++;
            return throwError(err);
          })
        )
      );

      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      actionsSubject.next(
        new MepAuthenticateActionTypes.SetToken({
          idToken: 'token-a',
          expires: expiryBelowThreshold.toISOString(),
        } as any)
      );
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
      credentialsService.refreshToken = jasmine
        .createSpy('refreshToken')
        .and.callFake(() => throwError('token-refresh-failed'));

      const results = [];
      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe((action) => results.push(action));

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      actionsSubject.next(
        new MepAuthenticateActionTypes.SetToken({
          idToken: 'token-a',
          expires: expiryBelowThreshold.toISOString(),
        } as any)
      );
      tick(6 * 60 * 1000);

      expect(results[0]).toEqual(
        new MepAuthenticateActionTypes.TokenRefreshFailed({
          idToken: 'token-a',
          expires: expiryBelowThreshold.toISOString(),
        } as any)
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
        new MepAuthenticateActionTypes.SetToken({
          idToken: 'expiring-token',
          expires: expiryBelowThreshold.toISOString(),
        } as any)
      );
      tick(6 * 60 * 1000);

      expect(results[0]).toEqual(
        new MepAuthenticateActionTypes.TokenRefreshSuccess({
          refreshedToken: { idToken: 'refreshed-token', expires: 'expiry-date' },
          expiredToken: { idToken: 'expiring-token', expires: expiryBelowThreshold.toISOString() },
        } as any)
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
      const externalToken = { expires: expiryBelowThreshold.toISOString() } as any; // token without idToken property indicates external.
      actionsSubject.next(new MepAuthenticateActionTypes.SetToken(externalToken));
      tick(1);

      expect(credentialsService.refreshToken).not.toHaveBeenCalled();
    }));
  });
});
