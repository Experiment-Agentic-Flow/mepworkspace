import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { ROUTE_PATHS } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceCommands, TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { APPLICATION_SPECIFIC_FEATURE_FLAGS } from '../../util/constants';
import * as OrchestrationActions from '../orchestration.actions';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade
  ) {}

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate([ROUTE_PATHS.ASSEMBLIES]))
      ),
    { dispatch: false }
  );

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsOfServiceEvents.userHasAcceptedTerms, TermsOfServiceEvents.acceptedTermsSuccess),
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
      map(() =>
        FeatureFlagsActions.loadInitialFeatureFlags({
          applicationSpecificFeatureFlags: APPLICATION_SPECIFIC_FEATURE_FLAGS,
        })
      )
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
          applicationSpecificFeatureFlags: APPLICATION_SPECIFIC_FEATURE_FLAGS,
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
          this.router.navigate([ROUTE_PATHS.ASSEMBLIES]);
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

  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => TermsOfServiceCommands.getAcceptanceTermsStatus(customer.sku, true))
    )
  );
}
