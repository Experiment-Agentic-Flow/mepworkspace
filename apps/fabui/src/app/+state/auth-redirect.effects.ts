import { inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, switchMap, take, tap } from 'rxjs/operators';

@Injectable()
export class AuthRedirectEffects {
  private readonly actions$ = inject(Actions);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly authFacade = inject(MepAuthenticateFacade);
  private readonly returnUrlStorageKey = 'fabui.returnUrl';

  constructor() {}

  private isDetachedBomRoute(): boolean {
    return this.router.url?.includes('/detached-bom') || window.location.pathname.includes('/detached-bom');
  }

  loginSuccessRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.loadLicenseSuccess),
        tap(() => {
          // Detached BOM window must stay on its route; do not apply global auth redirects.
          if (this.isDetachedBomRoute()) {
            return;
          }

          // Check for returnUrl in query params
          const returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'];
          const storedReturnUrl = this.getStoredReturnUrl();
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else if (storedReturnUrl) {
            this.router.navigateByUrl(storedReturnUrl);
          } else {
            this.router.navigateByUrl('/home');
          }
        })
      ),
    { dispatch: false }
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      map(() => FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: [] }))
    )
  );

  loginCallbackRedirectFallback$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SetToken, MepAuthenticateActionTypes.LoginIsValid),
        filter(() => this.router.url.includes('/login')),
        switchMap(() =>
          this.authFacade.validAuthentication$.pipe(
            take(1),
            filter((isValid) => isValid),
            tap(() => {
              // Ensure login callback URLs never become a terminal route in FABUI.
              this.router.navigateByUrl('/customers');
            })
          )
        )
      ),
    { dispatch: false }
  );

  private getStoredReturnUrl(): string | null {
    const storedReturnUrl = sessionStorage.getItem(this.returnUrlStorageKey);
    if (!storedReturnUrl) {
      return null;
    }

    sessionStorage.removeItem(this.returnUrlStorageKey);
    if (
      storedReturnUrl.includes('/login') ||
      storedReturnUrl.includes('/logout') ||
      storedReturnUrl.includes('/externalRedirect') ||
      storedReturnUrl.includes('/detached-bom')
    ) {
      return null;
    }

    return storedReturnUrl;
  }
}
