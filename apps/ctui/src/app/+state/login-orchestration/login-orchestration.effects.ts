import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';

import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesActions as AssembliesActionsOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssembliesActions } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { CustomerActions, CustomerFacade, LicenseActions, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { FeatureFlagsActions, FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable()
export class LoginOrchestrationEffects {

  private applicationSpecificFeatureFlags: string[] = [
    'CT_TrimbleCreatorReplacement',
    'TruEst_HVAC',
    'TruEst_UKLicense'
  ]

  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade,
    private featureFlagsFacade: FeatureFlagsFacade
  ) {}

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate(['assemblies']))
      ),
    { dispatch: false }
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
      map(() => FeatureFlagsActions.loadInitialFeatureFlags({applicationSpecificFeatureFlags: this.applicationSpecificFeatureFlags}))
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
        FeatureFlagsActions.loadFeatureFlagsByGroup({ region: action.applicationSettings.region, applicationSpecificFeatureFlags: this.applicationSpecificFeatureFlags }),
        AssembliesActionsOld.createFolderStructure(),
      ])
    )
  );

  // TODO - to be removed when isTrimbleCreatorReplacementActive is deleted
  navigateToHome$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActionsOld.createFolderStructureSuccess),
        tap(() => {
          this.featureFlagsFacade.featureFlagData$.pipe(take(1)).subscribe((data) => {
            const isTrimbleCreatorReplacementEnabled = data.CT_TrimbleCreatorReplacement ?? false;
            if (!isTrimbleCreatorReplacementEnabled) {
              this.router.navigate(['assemblies'])
            } else {
              this.router.navigate(['assemblies-new'])
            }
          });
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
      map(([_, customer]) => TermsActions.getAcceptanceTermsStatus(customer.sku, true))
    )
  );
}
