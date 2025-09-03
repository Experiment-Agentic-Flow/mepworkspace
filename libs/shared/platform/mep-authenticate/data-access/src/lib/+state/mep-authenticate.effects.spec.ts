import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';
import { defer, Observable, of, ReplaySubject, Subscription, throwError } from 'rxjs';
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
    refreshToken: () => {},
  };

  let tokenParserService: Partial<TokenParserService>;
  let sessionTokenSubject: ReplaySubject<SessionToken>;

  beforeEach(() => {
    tokenParserService = {
      buildSessionToken: jest.fn(),
    };

    sessionTokenSubject = new ReplaySubject<SessionToken>(1);   

    const mepAuthenticateFacadeStub: MepAuthenticateFacade = {
      validAuthentication$: of(),
      setToken: () => {},
      sessionToken$: sessionTokenSubject.asObservable(),
    } as any;
    sessionTokenSubject.next({} as SessionToken);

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

    const tokenRefreshSuccessAction = new MepAuthenticateActionTypes.TokenRefreshSuccess({
      refreshedToken: mockRefreshedToken,
      expiredToken: mockExpiringToken,
    });

    const tokenRefreshDelegatedSuccessAction = new MepAuthenticateActionTypes.TokenRefreshDelegatedSuccess({
      refreshedToken: mockRefreshedToken,
      expiredToken: mockExpiringToken,
    });

    const tokenRefreshFailedAction = new MepAuthenticateActionTypes.TokenRefreshFailed(mockExpiringToken);
    
    let mockLocksRequest: jest.Mock = jest.fn();
    let mockLocksRequestReleasedPromise : Promise<any>;
    let credentialsService: MepCredentialService;
    let effects : MepAuthenticateEffects;
    let automaticTokenRefreshSubscription : Subscription;
    let sessionTokenSubscription : Subscription;
    let mepAuthenticateFacade : MepAuthenticateFacade;
    let sessionTokenPipeSpy : jest.SpyInstance;
    let actualCredentialsServiceRefreshCallCount : number;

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

    beforeEach(() => {
      actions$ = actionsSubject.asObservable();
      effects = TestBed.inject(MepAuthenticateEffects);
      credentialsService = TestBed.inject(MepCredentialService);
      actualCredentialsServiceRefreshCallCount = 0;
      jest.spyOn(credentialsService, 'refreshToken').mockImplementation(() => {
        console.log('credentialsService.refreshToken called');
        
        actualCredentialsServiceRefreshCallCount++;
        return of(mockRefreshedToken);
      });
      
      mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      sessionTokenSubject.next(mockExpiringToken);
      sessionTokenPipeSpy = jest.spyOn(mepAuthenticateFacade.sessionToken$, 'pipe');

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
      automaticTokenRefreshSubscription.unsubscribe();
      sessionTokenSubscription?.unsubscribe();
      jest.useRealTimers();
    });

    /// TODOSS - docs
    function setupExpectedActionCheck(
      effects: MepAuthenticateEffects, 
      expectedAction: Action, 
      done: jest.DoneCallback,
      expectedCredentialsServiceRefreshCallCount?: number,
      expectedTokenPollingCount?: number
    ) {
      automaticTokenRefreshSubscription = effects.automaticTokenRefresh$.subscribe({
        next(action) {
          console.log('setupExpectedActionCheck actual:', action);
          console.log('setupExpectedActionCheck expected:', expectedAction);

          try {
            expect(action).toEqual(expectedAction);
            if (expectedCredentialsServiceRefreshCallCount) {
              expect(actualCredentialsServiceRefreshCallCount).toBe(expectedCredentialsServiceRefreshCallCount);
            }
            if (expectedTokenPollingCount) {
              expect(sessionTokenPipeSpy).toHaveBeenCalledTimes(expectedTokenPollingCount);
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

    function setupTimeoutsAndRetryCountsForRealTimerTests(effects: MepAuthenticateEffects)
    {
      // Reduce the actual timeouts for the retries to speed up the tests when using real timers
      mockExpiringToken.expires = new Date(Date.now() + 1000).toISOString();
      
      (effects as any)['TOKEN_REFRESH_RETRY_COUNT'] = 2;
      (effects as any)['TOKEN_EXPIRY_THRESHOLD_MS'] = 500;
      (effects as any)['TOKEN_REFRESH_RETRY_INTERVAL_MS'] = 200;
      (effects as any)['TOKEN_POLLING_RETRY_INTERVAL_MS'] = 200;  
    }

    [
      { triggerAction: new MepAuthenticateActionTypes.SetToken(mockExpiringToken) },
      { triggerAction: new MepAuthenticateActionTypes.AuthenticatedLogin(mockExpiringToken) },
      { triggerAction: new MepAuthenticateActionTypes.TokenRefreshSuccess({refreshedToken: mockExpiringToken, expiredToken: mockExpiringToken}) },
      { triggerAction: new MepAuthenticateActionTypes.TokenRefreshDelegatedSuccess({refreshedToken: mockExpiringToken, expiredToken: mockExpiringToken}) },
    ].forEach(testParams => {
      it('should acquire the lock and dispatch TokenRefreshSuccess on successful refresh', (done) => {
        jest.useFakeTimers(); // Set up fake timers to speed up the tests
                    
        setupExpectedActionCheck(effects, tokenRefreshSuccessAction, done, 1, 0);

        actionsSubject.next(testParams.triggerAction);
      
        jest.advanceTimersByTime(10 * 60 * 1000); // Wait for at least 5 minutes until the token refresh is scheduled

        console.log('Timers advanced...');

        if (mockLocksRequestReleasedPromise) {
          mockLocksRequestReleasedPromise.then((value) => {
            console.log('Promise executed:', value);
          });
        }
      });
    });

    it('should acquire the lock and fail on a failed credential check', (done) => {
      jest.useFakeTimers(); // Set up fake timers so the access token expiration time can be controlled

      credentialsService.refreshToken = jest.fn().mockReturnValue(
        defer(() => {
          actualCredentialsServiceRefreshCallCount++;
          return throwError(() => {
            return new Error('Failed to refresh token');
          });
        })
      );
        
      setupExpectedActionCheck(effects, tokenRefreshFailedAction, done, 5, 0);
    
      // Dispatch the action to trigger the effect
      const action = new MepAuthenticateActionTypes.TokenRefreshSuccess({refreshedToken: mockExpiringToken, expiredToken: mockExpiringToken});
      actionsSubject.next(action);
    
      jest.advanceTimersByTime(10 * 60 * 1000); // Wait for the 4 retries as well
    });
    
    it('should become a follower when the lock is not available and poll for a refreshed token. The token will be retrieved from state successfully from the first attempt.', (done) => {       
      // Setup mock to simulate lock not available (returning null for lock)
      mockLocksRequest.mockImplementation((lockName, options, callback) => {
        sessionTokenSubject.next(mockRefreshedToken); // Simulate the token being refreshed in another tab

        // Return null for the lock to simulate another tab having the lock
        return callback(null);
      });

      setupTimeoutsAndRetryCountsForRealTimerTests(effects);
      setupExpectedActionCheck(effects, tokenRefreshDelegatedSuccessAction, done, 0, 1);

      const action = new AuthenticatedLogin(mockExpiringToken);
      actionsSubject.next(action);
    });

    [
      { count: 2, delay: 650 },
      { count: 3, delay: 850 }
    ].forEach(attemptConfig => {
        it(`should become a follower when the lock is not available and poll for a refreshed token. The token will be retrieved from state successfully at attempt number ${attemptConfig.count} .`, (done) => {
          // Setup mock to simulate lock not available (returning null for lock)
        mockLocksRequest.mockImplementation((lockName, options, callback) => {
          // Return null for the lock to simulate another tab having the lock
          return callback(null);
        });

        setTimeout(() => {
          sessionTokenSubject.next(mockRefreshedToken);
        }, attemptConfig.delay);

        setupTimeoutsAndRetryCountsForRealTimerTests(effects);
        setupExpectedActionCheck(effects, tokenRefreshDelegatedSuccessAction, done, 0, attemptConfig.count);

        const action = new AuthenticatedLogin(mockExpiringToken);
        actionsSubject.next(action);
      });
    });

    it('should become a follower when the lock is not available and poll for a refreshed token. The token will not be refreshed.', (done) => {       
      // Setup mock to simulate lock not available (returning null for lock)
      mockLocksRequest.mockImplementation((lockName, options, callback) => {
        // Return null for the lock to simulate another tab having the lock
        return callback(null);
      });

      setupTimeoutsAndRetryCountsForRealTimerTests(effects);
      setupExpectedActionCheck(effects, tokenRefreshFailedAction, done, 0, 3);

      const action = new TokenRefreshSuccess({
        refreshedToken: mockExpiringToken,
        expiredToken: mockExpiringToken
      });
      actionsSubject.next(action);
    });
    
    
    // Test for handling immediate token refresh when token is about to expire
    it('should immediately refresh token if it is already near expiration', (done) => { 
      jest.useFakeTimers();

      // Create a token that is almost expired (less than 5 minutes remaining)
      const almostExpiredToken = {
        ...mockExpiringToken,
        expires: new Date(Date.now() + 2 * 60 * 1000).toISOString() // Only 2 minutes left
      } as SessionToken;
      sessionTokenSubject.next(almostExpiredToken);
      
      const action = new AuthenticatedLogin(almostExpiredToken);

      const expectedSuccessAction = new MepAuthenticateActionTypes.TokenRefreshSuccess({
        refreshedToken: mockRefreshedToken,
        expiredToken: almostExpiredToken,
      });
      
      setupExpectedActionCheck(effects, expectedSuccessAction, done, 0, 0);
      
      // Dispatch the action to trigger the effect
      actionsSubject.next(action);
      
      // We should see immediate refresh (no need to advance timers by much)
      jest.advanceTimersByTime(100); // Just a small advance to process the async code
    });
    
    // Test error handling when navigator.locks API fails
    it('should handle errors when lock API throws an exception', (done) => {
      jest.useFakeTimers();
      
      // Mock the locks.request to throw an error
      mockLocksRequest.mockImplementation(() => {
        throw new Error('Lock API not available');
      });                
      
      setupExpectedActionCheck(effects, tokenRefreshFailedAction, done, 0, 0);

      // Dispatch the action to trigger the effect
      const action = new AuthenticatedLogin(mockExpiringToken);
      actionsSubject.next(action);

      jest.advanceTimersByTime(5 * 60 * 1000);
    });
    
    // Test for newer token already in store
    it('should not refresh token if a newer token already exists in store', (done) => {
      jest.useFakeTimers();
              
      // Set up an existing newer token in the store with a future expiry date
      sessionTokenSubject.next(mockRefreshedToken);

      const action = new AuthenticatedLogin(mockExpiringToken);
      actionsSubject.next(action);

      setupExpectedActionCheck(effects, tokenRefreshDelegatedSuccessAction, done, 0, 0);

      // Advance time to trigger the token refresh
      jest.advanceTimersByTime(5 * 60 * 1000);
    });

    // Test for handling retries when token refresh fails initially but succeeds on retry
    it('should retry token refresh when refresh fails temporarily', (done) => {          
      // First call fails, second succeeds. mockImplementationOnce will not work because the observable returned with throwError will be "cold"
      credentialsService.refreshToken = jest.fn().mockImplementation(() => {
        return defer(() => {
          if (actualCredentialsServiceRefreshCallCount === 0) {
              actualCredentialsServiceRefreshCallCount++;
              return throwError(() => new Error('Temporary failure'));
          } else {
              actualCredentialsServiceRefreshCallCount++;
              return of(mockRefreshedToken);
          }
        });
      });

      setupTimeoutsAndRetryCountsForRealTimerTests(effects);
      setupExpectedActionCheck(effects, tokenRefreshSuccessAction, done, 2, 0);

      const action = new AuthenticatedLogin(mockExpiringToken);
      actionsSubject.next(action);
    });
  });
});
