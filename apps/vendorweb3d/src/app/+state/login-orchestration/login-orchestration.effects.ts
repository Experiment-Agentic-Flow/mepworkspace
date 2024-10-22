import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, tap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade
  ) {}

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(() => ApplicationSettingsActionTypes.clearApplicationSettings())
    )
  );

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate(['homepage']))
      ),
    { dispatch: false }
  );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActionTypes.clearApplicationSettings),
      map(() => new GetSession())
    )
  );

  loadSettings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.SessionAcquired),
        tap(() => this.router.navigate(['homepage']))
      ),
    { dispatch: false }
  );

  dispatchGainSight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
        ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
      ),
      switchMap((action) => [LoginOrchestrationActions.sendGainsightInfo()])
    )
  );

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) =>
        LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType })
      )
    )
  );

  invalidLicense$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomerActions.NoCustomerAvailable),
        tap(() => this.router.navigate(['request-license']))
      ),
    { dispatch: false }
  );
}
