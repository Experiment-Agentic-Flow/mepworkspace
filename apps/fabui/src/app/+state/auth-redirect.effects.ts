import { Injectable } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import { MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable()
export class AuthRedirectEffects {
  constructor(private actions$: Actions, private router: Router, private activatedRoute: ActivatedRoute) {}

  loginSuccessRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SetToken, MepAuthenticateActionTypes.LoginIsValid),
        tap(() => {
          // Check for returnUrl in query params
          const returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'];
          if (returnUrl) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.router.navigate(['/home']);
          }
        })
      ),
    { dispatch: false }
  );
}
