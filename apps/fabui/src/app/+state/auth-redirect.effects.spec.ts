import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { FeatureFlagsActions } from '../../../../../libs/shared/feature-flags/data-access/src';
import {
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
} from '../../../../../libs/shared/platform/mep-authenticate/data-access/src';
import { LicenseActions } from '../../../../../libs/shared/platform/mep-license/data-access/src';
import { AuthRedirectEffects } from './auth-redirect.effects';

describe('AuthRedirectEffects', () => {
  let effects: AuthRedirectEffects;
  let actions$: Observable<any>;
  let mockRouter: jest.Mocked<Router> & { url: string };
  let mockActivatedRoute: any;
  let mockAuthFacade: { validAuthentication$: Observable<boolean> };

  beforeEach(() => {
    sessionStorage.clear();
    mockRouter = {
      url: '/',
      navigate: jest.fn<(...args: any[]) => Promise<boolean>>().mockResolvedValue(true),
      navigateByUrl: jest.fn<(...args: any[]) => Promise<boolean>>().mockResolvedValue(true),
    } as any;

    mockActivatedRoute = {
      snapshot: {
        queryParams: {},
      },
    };

    mockAuthFacade = {
      validAuthentication$: of(true),
    };

    TestBed.configureTestingModule({
      providers: [
        AuthRedirectEffects,
        provideMockActions(() => actions$),
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: MepAuthenticateFacade, useValue: mockAuthFacade },
      ],
    });

    effects = TestBed.inject(AuthRedirectEffects);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('loginSuccessRedirect$', () => {
    it('should not redirect when current route is detached-bom', (done: () => void) => {
      mockRouter.url = '/detached-bom';
      const action = LicenseActions.loadLicenseSuccess({ license: {} as any });
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
          done();
        },
      });
    });

    it('should navigate to returnUrl from query params', (done: () => void) => {
      const returnUrl = '/projects/123?tab=overview';
      mockActivatedRoute.snapshot.queryParams = { returnUrl };

      const action = LicenseActions.loadLicenseSuccess({ license: {} as any });
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).toHaveBeenCalledWith(returnUrl);
          done();
        },
      });
    });

    it('should navigate to stored returnUrl when query param is missing and clear storage', (done: () => void) => {
      sessionStorage.setItem('fabui.returnUrl', '/projects/456');

      const action = LicenseActions.loadLicenseSuccess({ license: {} as any });
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/projects/456');
          expect(sessionStorage.getItem('fabui.returnUrl')).toBeNull();
          done();
        },
      });
    });

    it('should navigate to home when no returnUrl is available', (done: () => void) => {
      const action = LicenseActions.loadLicenseSuccess({ license: {} as any });
      actions$ = of(action);

      effects.loginSuccessRedirect$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
          done();
        },
      });
    });

    it.each(['/login', '/logout', '/externalRedirect', '/detached-bom'])(
      'should ignore forbidden stored returnUrl %s and navigate home',
      (forbiddenUrl: string, done: () => void) => {
        sessionStorage.setItem('fabui.returnUrl', forbiddenUrl);
        const action = LicenseActions.loadLicenseSuccess({ license: {} as any });
        actions$ = of(action);

        effects.loginSuccessRedirect$.subscribe({
          complete: () => {
            expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/home');
            done();
          },
        });
      }
    );
  });

  describe('loadFeatureFlags$', () => {
    it('should map SetToken to loadInitialFeatureFlags with empty app-specific flags', (done: () => void) => {
      const action = { type: MepAuthenticateActionTypes.SetToken };
      actions$ = of(action);

      effects.loadFeatureFlags$.subscribe((result) => {
        expect(result).toEqual(FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: [] }));
        done();
      });
    });
  });

  describe('loginCallbackRedirectFallback$', () => {
    it('should redirect to customers on SetToken when on login route and auth becomes valid', (done: () => void) => {
      mockRouter.url = '/login/callback';
      mockAuthFacade.validAuthentication$ = of(true);

      actions$ = of({ type: MepAuthenticateActionTypes.SetToken });

      effects.loginCallbackRedirectFallback$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/customers');
          done();
        },
      });
    });

    it('should redirect to customers on LoginIsValid when on login route', (done: () => void) => {
      mockRouter.url = '/login';
      mockAuthFacade.validAuthentication$ = of(true);

      actions$ = of({ type: MepAuthenticateActionTypes.LoginIsValid });

      effects.loginCallbackRedirectFallback$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/customers');
          done();
        },
      });
    });

    it('should not redirect when authentication is invalid', (done: () => void) => {
      mockRouter.url = '/login';
      mockAuthFacade.validAuthentication$ = of(false);

      actions$ = of({ type: MepAuthenticateActionTypes.SetToken });

      effects.loginCallbackRedirectFallback$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
          done();
        },
      });
    });

    it('should not run fallback logic when route is not login', (done: () => void) => {
      mockRouter.url = '/home';
      mockAuthFacade.validAuthentication$ = of(true);

      actions$ = of({ type: MepAuthenticateActionTypes.SetToken });

      effects.loginCallbackRedirectFallback$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
          done();
        },
      });
    });

    it('should use only the first auth validity value', (done: () => void) => {
      mockRouter.url = '/login';
      mockAuthFacade.validAuthentication$ = of(true, true);

      actions$ = of({ type: MepAuthenticateActionTypes.SetToken });

      effects.loginCallbackRedirectFallback$.subscribe({
        complete: () => {
          expect(mockRouter.navigateByUrl).toHaveBeenCalledTimes(1);
          expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/customers');
          done();
        },
      });
    });
  });
});
