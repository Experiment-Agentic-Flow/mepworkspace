import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
// import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/mep-license-v3/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';
import { loadScales } from '@hcworkspace/shared/scales/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/estimating/user-settings/data-access';
import * as OrchestrationActions from '../orchestration.actions';
import { ROUTE_PATHS } from '../../app.constants';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private actions$: Actions, private router: Router, private customerFacade: CustomerFacade) {}

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate([ROUTE_PATHS.LIBRARIES]))
      ),
    { dispatch: false }
  );

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );
  // clearApplicationSettings$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(LicenseActions.loadLicenseSuccess),
  //     map(() => ApplicationSettingsActionTypes.clearApplicationSettings())
  //   )
  // );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => new GetSession())
    )
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      mergeMap(() => [LicenseActions.loadInitialFeatureFlags(), new RequestLoadUserSettings(), loadScales()])
    )
  );

  // loadSettings$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
  //     map(() => ApplicationSettingsActionTypes.loadApplicationSettings())
  //   )
  // );

  dispatchGainSight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        // ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
        // ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
        LicenseActions.loadInitialFeatureFlagsSuccess
      ),
      mergeMap((action) => [
        LoginOrchestrationActions.sendGainsightInfo(),
        OrchestrationActions.doWorkBehindFeatureFlag(),
      ])
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) =>
        LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType })
      )
    )
  );
  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      // map(([_, customer]) => TermsActions.getAcceptanceTermsStatus(customer.sku, true))
      map(([_, customer]) =>
        LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType })
      )
    )
  );
}
