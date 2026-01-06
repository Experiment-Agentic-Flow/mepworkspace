import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AUTH_RETURN_URL_KEY } from '@hcworkspace/shared-platform-mep-authenticate-feature';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class AuthRedirectEffects {
  // Routes where we should NOT redirect after authentication validation
  // These are standalone pages that open in separate windows/tabs
  private readonly noRedirectRoutes = [
    '/bom-detached'
  ];

  constructor(
    private actions$: Actions,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  loginSuccessRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SetToken, MepAuthenticateActionTypes.LoginIsValid),
        tap(() => {
          const currentUrl = this.router.url;
          
          // Don't redirect if already on a standalone route (like detached BOM panel)
          const isOnStandaloneRoute = this.noRedirectRoutes.some(route => currentUrl.includes(route));
          if (isOnStandaloneRoute) {
            return; // Stay on current page
          }
          
          // Check for stored return URL first (from guard sessionStorage)
          const storedReturnUrl = sessionStorage.getItem(AUTH_RETURN_URL_KEY);
          if (storedReturnUrl) {
            sessionStorage.removeItem(AUTH_RETURN_URL_KEY); // Clear it after use
            this.router.navigateByUrl(storedReturnUrl);
            return;
          }
          
          // Check for returnUrl in query params (fallback)
          const returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            // Only redirect to /home if currently on auth-related pages
            const isOnAuthPage = currentUrl === '/' || 
              currentUrl.includes('/login') || 
              currentUrl.includes('/logout') || 
              currentUrl.includes('/externalRedirect');
            if (isOnAuthPage) {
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
