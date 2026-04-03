import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';

/** Key used to store the return URL in sessionStorage during auth flow */
const AUTH_RETURN_URL_KEY = 'auth_return_url';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class AuthRedirectEffects {
  // Routes where we should NOT redirect after authentication validation
  // These are standalone pages that open in separate windows/tabs
  private readonly noRedirectRoutes = ['/bom-detached'];

  constructor(
    private actions$: Actions,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  loginSuccessRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.loadLicenseSuccess),
        tap(() => {
          const currentRouterUrl = this.router.url;
          // Use browser's actual URL as well, since router URL might not be set yet
          // when opening a new window directly to a route
          const browserUrl = window.location.pathname;

          // Don't redirect if already on a standalone route (like detached BOM panel)
          // Check both router URL and browser URL since router might not have resolved yet
          const isOnStandaloneRoute = this.noRedirectRoutes.some(
            (route) => currentRouterUrl.includes(route) || browserUrl.includes(route)
          );
          if (isOnStandaloneRoute) {
            return; // Stay on current page - let the router handle navigation
          }

          // Check for stored return URL first (from guard sessionStorage)
          const storedReturnUrl = sessionStorage.getItem(AUTH_RETURN_URL_KEY);
          if (storedReturnUrl) {
            sessionStorage.removeItem(AUTH_RETURN_URL_KEY); // Clear it after use
            if (!storedReturnUrl.includes('/bom-detached')) {
              this.router.navigateByUrl(storedReturnUrl);
              return;
            }
            // bom-detached stored URL is ignored; fall through to normal redirect logic
          }

          // Check for returnUrl in query params (fallback)
          const returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            // Only redirect to /home if currently on auth-related pages
            const isOnAuthPage =
              currentRouterUrl === '/' ||
              currentRouterUrl.includes('/login') ||
              currentRouterUrl.includes('/logout') ||
              currentRouterUrl.includes('/customers') ||
              currentRouterUrl.includes('/externalRedirect');
            // Also check browser URL to avoid redirecting when navigating directly to a valid route
            const browserIsOnAuthPage =
              browserUrl === '/' ||
              browserUrl.includes('/login') ||
              browserUrl.includes('/logout') ||
              browserUrl.includes('/customers') ||
              browserUrl.includes('/externalRedirect');
            if (isOnAuthPage && browserIsOnAuthPage) {
              this.router.navigateByUrl('/home');
            }
            // Otherwise stay on current page (user navigated directly to a valid route)
          }
        })
      ),
    { dispatch: false }
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      map(() => FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }))
    )
  );
}
