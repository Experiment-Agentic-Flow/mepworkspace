import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  MepAuthenticateActionTypes
} from '@hcworkspace/shared/mep-authenticate/data-access';
import * as CustomerActions from '@hcworkspace/shared/mep-license-v3/data-access';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, tap } from 'rxjs/operators';
import * as LoginOrchestrationActions from './login-orchestration.actions';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
  ) {}

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      mergeMap(() => [CustomerActions.ClearCustomerState(), CustomerActions.clearLicenseState()])
    )
  );

  clearCustomerState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.ClearCustomerState),
      map(() => LoginOrchestrationActions.navigateToCustomers())
    )
  );

  navigateToCustomers$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LoginOrchestrationActions.navigateToCustomers),
        tap(() => this.router.navigate(['customers']))
      ),
    { dispatch: false }
  );

  navigateEulaPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TermsActions.userNeedsToAcceptTerms),
        tap(() => this.router.navigate(['eula']))
      ),
    { dispatch: false }
  );
}
