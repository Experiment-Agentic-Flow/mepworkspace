import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  MepAuthenticateActionTypes,
  MepCredentialService,
  LogoutSuccess,
  MepAuthenticateFacade,
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, createEffect, Effect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
import {
  NewCustomerSelection,
  CustomerSelected,
} from '@hcworkspace/shared/mep-license-v3/data-access';
import * as CustomerActions from '@hcworkspace/shared/mep-license-v3/data-access';

import * as LoginOrchestrationActions from './login-orchestration.actions';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService
  ) {}

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      mergeMap(() => [CustomerActions.ClearCustomerState(), CustomerActions.ClearLicenseState()])
    )
  );

  clearCustomerState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.ClearCustomerState),
      map(() => LoginOrchestrationActions.navigateToCustomers())
    )
  );

  // @Effect()
  // loadSettings$ = this.actions$.pipe(
  //   ofType(LicenseActionTypes.InitialFeatureFlagSuccess),
  //   map(() => new LoadCompanySettings())
  // );

  navigateToCustomers$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LoginOrchestrationActions.navigateToCustomers),
        tap(() => this.router.navigate(['customers']))
      ),
    { dispatch: false }
  );

  loggedOut$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
        withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
        filter(([_, authenticated]) => !authenticated),
        tap(([action, _]) => {
          this.router.navigate([
            'externalRedirect',
            {
              externalUrl:
                this.mepCredentialService.logoutUrl +
                '?id_token_hint=' +
                (action as LogoutSuccess).payload.idToken +
                '&post_logout_redirect_uri=' +
                this.mepCredentialService.redirectUrl,
            },
          ]);
        })
      ),
    { dispatch: false }
  );
}
