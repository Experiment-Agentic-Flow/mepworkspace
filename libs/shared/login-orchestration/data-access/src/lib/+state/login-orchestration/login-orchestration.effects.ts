import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as
  MepAuthenticateActions from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerActions, LicenseActions } from '@hcworkspace/shared/mep-license-v3/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as LoginOrchestrationActions from './login-orchestration.actions';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private licenseFacade: LicenseFacade
  ) { }

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActions.MepAuthenticateActionTypes.SetToken),
      mergeMap(() => [CustomerActions.ClearCustomerState(), LicenseActions.clearLicenseState()])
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

  logoutWhenLicenseRenewFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        LicenseActions.renewLicenseFailureCausedByInactivity,
        LicenseActions.renewLicenseFailure
      ),
      switchMap(() => of(new MepAuthenticateActions.Logout())))
  );

  deleteLicense$ = createEffect(
    () => this.actions$.pipe(
      ofType(MepAuthenticateActions.MepAuthenticateActionTypes.DeleteLicense),
      withLatestFrom(this.licenseFacade.license$),
      map(([_, license]) => LicenseActions.deleteLicense({ licenseId: license.id }))
    )
  )
}
