import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { of } from 'rxjs';
import * as OrchestrationActions from '../orchestration.actions';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade
  ) {}

  applicationSettingsError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadFeatureFlagsFailure, ApplicationSettingsActionTypes.applicationSettingsFailure),
      switchMap(() =>
        of(ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }))
      ),
      tap(() => this.router.navigate(['projects']))
    )
  );

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => {
          this.router.navigate(['projects']);
        })
      ),
    { dispatch: false }
  );

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  invalidEMSLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.NoCustomerAvailable),
      map(() => {
        return OrchestrationActions.loadTSOLicense();
      })
    )
  );

  invalidLicense$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.loadTSOLicenceFailure),
        tap(() => {
          this.router.navigate(['invalid-license']);
        })
      ),
    { dispatch: false }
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

  checkTSOLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.loadTSOLicense),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        console.log(customer);
        return OrchestrationActions.loadTSOLicenceFailure();
      })
    )
  );

  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => TermsActions.getAcceptanceTermsStatus(customer.sku, true))
    )
  );

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
      map(() => ApplicationSettingsActionTypes.clearApplicationSettings())
    )
  );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActionTypes.clearApplicationSettings),
      map(() => new GetSession())
    )
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      map(() => FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }))
    )
  );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadInitialFeatureFlagsSuccess),
      map(() => ApplicationSettingsActionTypes.loadApplicationSettings())
    )
  );

  selectRegion$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ApplicationSettingsActionTypes.selectRegionForApplicationSettings),
        tap(() => this.router.navigate(['region']))
      ),
    { dispatch: false }
  );

  fetchFlagsByRegion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
        ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
      ),
      mergeMap((action) => [
        FeatureFlagsActions.loadFeatureFlagsByGroup({
          region: action.applicationSettings.region,
          applicationSpecificFeatureFlags: null,
        }),
        OrchestrationActions.navigateToHome(),
      ])
    )
  );

  navigateToHome$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.navigateToHome),
        tap(() => {
          this.router.navigate(['projects']);
        })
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

  loginIsValid$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.LoginIsValid),
      map(() => OrchestrationActions.navigateToHome())
    )
  );
}
