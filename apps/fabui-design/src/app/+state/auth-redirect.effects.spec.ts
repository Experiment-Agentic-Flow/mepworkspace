import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { AuthRedirectEffects } from './auth-redirect.effects';

describe('AuthRedirectEffects', () => {
  let effects: AuthRedirectEffects;
  let actions$: Observable<any>;
  let mockRouter: jest.Mocked<Router>;
  let mockActivatedRoute: any;

  beforeEach(() => {
    sessionStorage.clear();
    mockRouter = {
      navigate: jest.fn().mockResolvedValue(true),
      navigateByUrl: jest.fn().mockResolvedValue(true),
      url: '/login', // Default to login page
    } as any;

    mockActivatedRoute = {
      snapshot: {
        queryParams: {},
      },
    };

    TestBed.configureTestingModule({
      providers: [
        AuthRedirectEffects,
        provideMockActions(() => actions$),
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    });

    effects = TestBed.inject(AuthRedirectEffects);
  });

  afterEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('loginSuccessRedirect$', () => {
    it('should navigate to home when SetToken is dispatched with no returnUrl', (done) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
        done();
      });
    });

    it('should navigate to returnUrl when SetToken is dispatched with returnUrl', (done) => {
      const returnUrl = '/projects/123';
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = { returnUrl };
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(returnUrl);
        done();
      });
    });

    it('should navigate to home when LoginIsValid is dispatched with no returnUrl', (done) => {
      const action = { type: MepAuthenticateActionTypes.LoginIsValid };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
        done();
      });
    });

    it('should navigate to returnUrl when LoginIsValid is dispatched with returnUrl', (done) => {
      const returnUrl = '/dashboard';
      const action = { type: MepAuthenticateActionTypes.LoginIsValid };
      mockActivatedRoute.snapshot.queryParams = { returnUrl };
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(returnUrl);
        done();
      });
    });

    it('should handle complex returnUrl with query parameters', (done) => {
      const returnUrl = '/projects/detail/123?view=summary&tab=info';
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = { returnUrl };
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(returnUrl);
        done();
      });
    });

    it('should handle returnUrl with special characters', (done) => {
      const returnUrl = '/projects/detail/abc-123_xyz';
      const action = { type: MepAuthenticateActionTypes.LoginIsValid };
      mockActivatedRoute.snapshot.queryParams = { returnUrl };
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(returnUrl);
        done();
      });
    });

    it('should navigate to valid stored returnUrl and clear it from sessionStorage', (done) => {
      sessionStorage.setItem('auth_return_url', '/projects/123');
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/projects/123');
        expect(sessionStorage.getItem('auth_return_url')).toBeNull();
        done();
      });
    });

    it('should ignore stored bom-detached returnUrl and navigate to home when on login page', (done) => {
      sessionStorage.setItem('auth_return_url', '/bom-detached');
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
        expect(sessionStorage.getItem('auth_return_url')).toBeNull();
        done();
      });
    });

    it('should clear stored bom-detached returnUrl without navigating when not on auth page', (done) => {
      mockRouter.url = '/projects/123';
      sessionStorage.setItem('auth_return_url', '/bom-detached');
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
        expect(sessionStorage.getItem('auth_return_url')).toBeNull();
        done();
      });
    });

    it('should perform side effects without dispatching actions (dispatch: false)', (done) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      // Even though dispatch: false, the effect stream may pass through internally
      // The key is it doesn't dispatch to the store
      effects.loginSuccessRedirect$.subscribe({
        complete: () => {
          // The important part: router navigation was called
          expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
          done();
        },
      });
    });
  });

  describe('loadFeatureFlags$', () => {
    it('should dispatch loadInitialFeatureFlags when SetToken is dispatched', (done) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      actions$ = of(action);

      effects.loadFeatureFlags$.subscribe((result) => {
        expect(result.type).toBe(FeatureFlagsActions.loadInitialFeatureFlags.type);
        expect(result.applicationSpecificFeatureFlags).toBeNull();
        done();
      });
    });

    it('should pass null for applicationSpecificFeatureFlags', (done) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      actions$ = of(action);

      effects.loadFeatureFlags$.subscribe((result: any) => {
        expect(result).toBeDefined();
        expect(result.applicationSpecificFeatureFlags).toBeNull();
        done();
      });
    });

    it('should map SetToken to loadInitialFeatureFlags action', (done) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      actions$ = of(action);

      effects.loadFeatureFlags$.subscribe((result) => {
        expect(result).toEqual(FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }));
        done();
      });
    });

    it('should handle multiple SetToken actions', (done) => {
      const action1 = { type: MepAuthenticateActionTypes.SetToken };
      const action2 = { type: MepAuthenticateActionTypes.SetToken };
      actions$ = of(action1, action2);

      const results: any[] = [];
      effects.loadFeatureFlags$.subscribe({
        next: (result) => {
          results.push(result);
        },
        complete: () => {
          expect(results.length).toBe(2);
          results.forEach((result) => {
            expect(result.type).toBe(FeatureFlagsActions.loadInitialFeatureFlags.type);
          });
          done();
        },
      });
    });
  });

  describe('Effect Properties', () => {
    it('should have loginSuccessRedirect$ effect defined', () => {
      expect(effects.loginSuccessRedirect$).toBeDefined();
    });

    it('should have loadFeatureFlags$ effect defined', () => {
      expect(effects.loadFeatureFlags$).toBeDefined();
    });

    it('should properly inject Router dependency', () => {
      expect(effects['router']).toBe(mockRouter);
    });

    it('should properly inject ActivatedRoute dependency', () => {
      expect(effects['activatedRoute']).toBe(mockActivatedRoute);
    });
  });

  describe('Integration Tests', () => {
    it('should handle authentication flow from SetToken to home navigation', (done) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
        expect(mockRouter.navigate).not.toHaveBeenCalled();
        done();
      });
    });

    it('should handle authentication flow from LoginIsValid to return URL', (done) => {
      const returnUrl = '/my-page';
      const action = { type: MepAuthenticateActionTypes.LoginIsValid };
      mockActivatedRoute.snapshot.queryParams = { returnUrl };
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(returnUrl);
        expect(mockRouter.navigate).not.toHaveBeenCalled();
        done();
      });
    });

    it('should handle session acquisition and feature flag loading', (done) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      actions$ = of(action);

      effects.loadFeatureFlags$.subscribe((result) => {
        expect(result.type).toBe(FeatureFlagsActions.loadInitialFeatureFlags.type);
        done();
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty string returnUrl', (done) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = { returnUrl: '' };
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        // Empty string is falsy, should navigate to home
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
        done();
      });
    });

    it('should handle returnUrl with leading slash', (done) => {
      const returnUrl = '/absolute/path/to/page';
      const action = { type: MepAuthenticateActionTypes.LoginIsValid };
      mockActivatedRoute.snapshot.queryParams = { returnUrl };
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(returnUrl);
        done();
      });
    });

    it('should handle query params object with multiple keys', (done) => {
      const returnUrl = '/projects/123';
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {
        returnUrl,
        otherParam: 'value',
        anotherParam: '123',
      };
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(returnUrl);
        done();
      });
    });

    it('should NOT redirect when already on a valid route (bom-detached)', (done) => {
      mockRouter.url = '/bom-detached';
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
        done();
      });
    });

    it('should NOT redirect when already on a valid application route', (done) => {
      mockRouter.url = '/projects/123';
      const action = { type: MepAuthenticateActionTypes.LoginIsValid };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
        done();
      });
    });

    it('should redirect when on login page', (done) => {
      mockRouter.url = '/login';
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
        done();
      });
    });

    it('should redirect when on logout page', (done) => {
      mockRouter.url = '/logout';
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
        done();
      });
    });

    it('should redirect when on externalRedirect page', (done) => {
      mockRouter.url = '/externalRedirect';
      const action = { type: MepAuthenticateActionTypes.SetToken };
      mockActivatedRoute.snapshot.queryParams = {};
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe(() => {
        expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
        done();
      });
    });
  });
});
