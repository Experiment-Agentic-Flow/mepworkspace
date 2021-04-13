import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  MepAuthenticateActionTypes,
  MepCredentialService
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoginEffects {
  constructor(
    private actions$: Actions,
    private window$: Window,
    private router: Router,
    private mepCredentialService: MepCredentialService
  ) {
  }

  @Effect({ dispatch: false })
  redirectToHomePage$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LoginIsValid, MepAuthenticateActionTypes.SetToken),
    tap(() => {
      // redirect to the home page
      this.router.navigate(['']);
    })
  );

  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
    tap(() => {
      this.window$.location.href = this.mepCredentialService.logoutUrl;
    })
  );
}


