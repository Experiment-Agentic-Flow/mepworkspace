import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';

@Injectable()
export class AuthRedirectEffects {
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
          // console.log('🚀 Auth redirect effect triggered! Current URL:', this.router.url);
          // Check for returnUrl in query params
          const returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            console.log('🔀 Navigating to returnUrl:', returnUrl);
            this.router
              .navigateByUrl(returnUrl)
              .then
              // success => console.log('✅ Navigation to returnUrl succeeded:', success),
              // error => console.error('❌ Navigation to returnUrl failed:', error)
              ();
          } else {
            console.log('🔀 Navigating to /home');
            this.router
              .navigateByUrl('/home')
              .then
              // success => console.log('✅ Navigation to /home succeeded:', success),
              // error => console.error('❌ Navigation to /home failed:', error)
              ();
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
