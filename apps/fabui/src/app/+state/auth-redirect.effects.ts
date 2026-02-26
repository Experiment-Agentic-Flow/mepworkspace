import { inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class AuthRedirectEffects {
  private readonly actions$ = inject(Actions);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly returnUrlStorageKey = 'fabui.returnUrl';

  constructor() {}

  loginSuccessRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SetToken, MepAuthenticateActionTypes.LoginIsValid),
        tap(() => {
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
      map(() => FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }))
    )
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
      storedReturnUrl.includes('/externalRedirect')
    ) {
      return null;
    }

    return storedReturnUrl;
  }
}
