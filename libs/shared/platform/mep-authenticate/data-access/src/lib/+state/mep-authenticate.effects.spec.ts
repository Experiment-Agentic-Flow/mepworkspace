import { HttpClientTestingModule } from '@angular/common/http/testing';
import { fakeAsync, flush, flushMicrotasks, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { Observable, of, ReplaySubject, Subscription, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SessionResponse } from '../models/session-response.model';
import { SessionToken } from '../models/session-token.model';
import { MepCredentialService } from '../services/mep-credential.service';
import { TokenParserService } from '../services/token-parser.service';
import * as MepAuthenticateActionTypes from './mep-authenticate.actions';
import { MepAuthenticateEffects } from './mep-authenticate.effects';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { AuthenticatedLogin, TokenRefreshSuccess } from './mep-authenticate.actions';
import { Action } from '@ngrx/store';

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
  let mockLocksRequest: jest.Mock;
  let mockLocksRequestReleasedPromise : Promise<any>;

  beforeEach(() => {
    tokenParserService = {
      buildSessionToken: jest.fn(),
    };

    mockLocksRequest = jest.fn();

    // Define the navigator object on the global scope if it doesn't exist.
    // Object.defineProperty is a robust way to do this.
    Object.defineProperty(window, 'navigator', {
      value: {
        locks: {
          request: mockLocksRequest,
        },
      },
      writable: true, // Allows us to change the mock implementation in different tests
    });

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

    // Mock for a SUCCESSFUL lock acquisition
    mockLocksRequest.mockImplementation((lockName, options, callback) => {
      console.log('mockLocksRequest called');

      const mockLock = { name: lockName, mode: 'exclusive' };
      mockLocksRequestReleasedPromise = callback(mockLock);

      console.log('callbackResult', mockLocksRequestReleasedPromise);

      return mockLocksRequestReleasedPromise;
    });
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.clearAllMocks(); // TODOSS
  });

  describe('navigateToLogout$', () => {
    it(`should navigate to 'logout' page`, () => {
      actions$ = of(new MepAuthenticateActionTypes.Logout());

      const authenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      authenticateFacade.sessionToken$ = of({ uuid: 'uuid' } as any);

      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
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
      const logoutSpy = jest.spyOn(credServiceStub, 'logout').mockImplementation(() => of(true));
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
      jest.spyOn(credentialsServiceStub, 'logoutUrl', 'get').mockReturnValue('logout-url');
      jest.spyOn(credentialsServiceStub, 'redirectUrl', 'get').mockReturnValue('redirect_uri');

      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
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
      const isSessionValidSpy = jest.spyOn(credServiceStub, 'isSessionValid').mockImplementation(() => of({} as SessionToken));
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
      jest.spyOn(mepCredentialService, 'isSessionValid').mockImplementation(()=> {throw {} as any});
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
      jest.spyOn(credServiceStub, 'deleteSession').mockReturnValue(of(true));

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
      jest.spyOn(mepCredentialService, 'deleteSession').mockReturnValue(throwError(''));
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
      jest.spyOn(credServiceStub, 'getSession').mockReturnValue(of(sessionResponse));

      const sessionToken = { accessToken, name: 'Jane Doe' } as SessionToken;
      (tokenParserService.buildSessionToken as jest.Mock).mockImplementation(() => sessionToken);

      actions$ = hot('a', { a: new MepAuthenticateActionTypes.Authorize(accessToken) });

      const subject = TestBed.inject(MepAuthenticateEffects);

      expect(subject.authorize$).toBeObservable(hot('a', { a: new MepAuthenticateActionTypes.SetToken(sessionToken) }));
      expect(credServiceStub.getSession).toHaveBeenCalledWith(accessToken);
      expect(tokenParserService.buildSessionToken).toHaveBeenCalledWith(sessionResponse);
    });

    it('should NOT dispatch anything if session response is falsy', () => {
      const accessToken = 'test-access-token';

      const credServiceStub = TestBed.inject(MepCredentialService);
      jest.spyOn(credServiceStub, 'getSession').mockReturnValue(of(null));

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
      jest.spyOn(credServiceStub, 'refreshAuthorizationSession').mockReturnValue(of(sessionResponse));

      const refreshedToken = { accessToken, name: 'Jane Doe' } as SessionToken;
      (tokenParserService.buildSessionToken as jest.Mock).mockImplementation(() => refreshedToken);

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
      jest.spyOn(credServiceStub, 'refreshAuthorizationSession').mockReturnValue(of(null));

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
      jest.spyOn(credServiceStub, 'loginAuthViaTpaas').mockReturnValue(of({} as SessionToken));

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
    it('should ONLY refresh the access token when the time to expiry falls below the threshold of 5 minutes', (done) => {
      jest.useFakeTimers();
      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jest.fn().mockReturnValue(of({ idToken: 'refreshed-token' } as SessionToken));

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

      subject.automaticTokenRefresh$.subscribe({
        next(action) {
          results.push(action);
        },
        complete() {
          expect(results.length).toEqual(1);
          expect(results[0]).toEqual(
            new MepAuthenticateActionTypes.TokenRefreshSuccess({
              refreshedToken: { idToken: 'refreshed-token' },
              expiredToken: { idToken: 'token', expires: expiryAboveThreshold.toISOString() },
            } as any)
          );
          done();
        },
      });

      jest.advanceTimersByTime(20 * 60 * 1000);
    });

    it('should continue to monitor tokens for expiry after a token refresh occurs', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const credentialsService = TestBed.inject(MepCredentialService);
      jest.spyOn(credentialsService, 'refreshToken').mockReturnValue(
        of({} as SessionToken)
      );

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

      expect(credentialsService.refreshToken).toHaveBeenCalledTimes(3);
    }));

    it('should retry the token refresh on failure for up to 5 times with a delay between attempts', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      let refreshAttempts = 0;
      const credentialsService = TestBed.inject(MepCredentialService);
      credentialsService.refreshToken = jest.fn(() =>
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
      credentialsService.refreshToken = jest.fn(() => throwError('token-refresh-failed'));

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
      credentialsService.refreshToken = jest.fn().mockReturnValue(of({ idToken: 'refreshed-token', expires: 'expiry-date' }));

      const results = [];
      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe((action) => {
        console.log('action received:', action);
        results.push(action)
      });

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      actionsSubject.next(
        new MepAuthenticateActionTypes.SetToken({
          idToken: 'expiring-token',
          expires: expiryBelowThreshold.toISOString(),
        } as any)
      );
      tick(6 * 60 * 1000);
      
      console.log('results:', results);

      Promise.resolve(); 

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
      credentialsService.refreshToken = jest.fn().mockReturnValue(() => of({}));

      const subject = TestBed.inject(MepAuthenticateEffects);
      subject.automaticTokenRefresh$.subscribe();

      const expiryBelowThreshold = new Date();
      expiryBelowThreshold.setMinutes(expiryBelowThreshold.getMinutes() + 4);
      const externalToken = { expires: expiryBelowThreshold.toISOString() } as any; // token without idToken property indicates external.
      actionsSubject.next(new MepAuthenticateActionTypes.SetToken(externalToken));
      tick(1);

      expect(credentialsService.refreshToken).not.toHaveBeenCalled();
    }));
    
    describe('automaticTokenRefresh$ after refactoring', () => {
      const mockExpiringToken = {
        idToken: 'expiring-id-token',
        accessToken: 'expiring-access-token',
        expires: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // Expires in 10 mins
      } as SessionToken;

      const mockRefreshedToken = {
        idToken: 'new-id-token',
        accessToken: 'new-access-token',
        expires: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // Expires in 60 mins
      } as SessionToken;

      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const tokenRefreshSuccessAction = new MepAuthenticateActionTypes.TokenRefreshSuccess({
        refreshedToken: mockRefreshedToken,
        expiredToken: mockExpiringToken,
      });

      const tokenRefreshFailedAction = new MepAuthenticateActionTypes.TokenRefreshFailed(mockExpiringToken);

      let credentialsServiceTokenRefreshCallCount = 0;

      let effects : MepAuthenticateEffects;
      let subscription : Subscription;

      beforeEach(() => {
        credentialsServiceTokenRefreshCallCount = 0;
        effects = TestBed.inject(MepAuthenticateEffects);
      });

      afterEach(() => {
        subscription.unsubscribe();
      });

      it('should acquire the lock and dispatch TokenRefreshSuccess on successful refresh', (done) => {
        jest.useFakeTimers(); // Set up fake timers so the access token expiration time can be controlled

        const credentialsService = TestBed.inject(MepCredentialService);
        credentialsService.refreshToken = jest.fn().mockReturnValue(of(mockRefreshedToken));       
        
        // Create the action that will trigger the effect
        const action = new AuthenticatedLogin(mockExpiringToken);
          
        setupExpectedActionCheck(effects, tokenRefreshSuccessAction, done);
      
        // Dispatch the action to trigger the effect
        actionsSubject.next(action);
      
        jest.advanceTimersByTime(6 * 60 * 1000); // Wait for at least 5 minutes until the token refresh is scheduled

        console.log('Timers advanced...');

        if (mockLocksRequestReleasedPromise) {
          mockLocksRequestReleasedPromise.then((value) => {
            console.log('Promise executed:', value);
          });
        }
      }, 1000); // Set a lower timeout than the default 5000 since the timers are advanced manually

      it('should acquire the lock and fail on a failed credential check', (done) => {
        jest.useFakeTimers(); // Set up fake timers so the access token expiration time can be controlled

        const credentialsService = TestBed.inject(MepCredentialService);
        credentialsService.refreshToken = jest.fn().mockReturnValue(throwError(() => {
          credentialsServiceTokenRefreshCallCount++;
          return new Error('Failed to refresh token');
        }));

        const effects = TestBed.inject(MepAuthenticateEffects);
      
        // Create the action that will trigger the effect
        const action = new AuthenticatedLogin(mockExpiringToken);
          
        setupExpectedActionCheck(effects, tokenRefreshFailedAction, done, 5);
      
        // Dispatch the action to trigger the effect
        actionsSubject.next(action);
      
        jest.advanceTimersByTime(10 * 60 * 1000); // Wait for the 4 retries as well
      }, 1000);

      function setupExpectedActionCheck(
        effects: MepAuthenticateEffects, 
        expectedAction: Action, 
        done: jest.DoneCallback,
        expectedRetryCount?: number) 
      {
        subscription = effects.automaticTokenRefresh$.subscribe({
          next(action) {
            console.log('Emitted Actions in subscription:', action);

            try {
              expect(action).toEqual(expectedAction);
              if (expectedRetryCount) {
                expect(credentialsServiceTokenRefreshCallCount).toBe(expectedRetryCount);
              }

              done();
            } catch (error) {
              done(error);
            }
          },
          error(error) {
            done(error);
          },
        });
      }
    });
  });
});
