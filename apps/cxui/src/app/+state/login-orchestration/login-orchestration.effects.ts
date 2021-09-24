import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  MepAuthenticateActionTypes,
  MepCredentialService,
  LogoutSuccess,
  MepAuthenticateFacade,
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
import {
  ClearCustomerState,
  ClearLicenseState,
  CustomerActionTypes,
} from '@hcworkspace/shared/mep-license/data-access';
import * as LoginOrchestrationActions from './login-orchestration.actions';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService
  ) {}

  @Effect()
  setToken$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SetToken),
    mergeMap(() => [new ClearCustomerState(), new ClearLicenseState()])
  );

  @Effect()
  clearCustomerState$ = this.actions$.pipe(
    ofType(CustomerActionTypes.ClearCustomerState),
    map(() => LoginOrchestrationActions.navigateToCustomers())
  );
  @Effect({ dispatch: false })
  navigateToCustomers$ = this.actions$.pipe(
    ofType(LoginOrchestrationActions.navigateToCustomers),
    tap(() => this.router.navigate(['customers']))
  );

  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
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
  );
}
