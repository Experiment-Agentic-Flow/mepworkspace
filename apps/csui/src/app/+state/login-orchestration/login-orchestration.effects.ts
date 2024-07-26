import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateActionTypes
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import {FeatureFlagsActions} from '@hcworkspace/shared/feature-flags/data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {}

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate(['/home']))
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
      mergeMap(() => [
        FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null}),
        new RequestLoadUserSettings(),
      ])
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

  fetchFlagsByRegion$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
          ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
        ),
        mergeMap((action) => [
          FeatureFlagsActions.loadFeatureFlagsByGroup(
            { region: action.applicationSettings.region, applicationSpecificFeatureFlags: null }),
          ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        ]),

        tap(() => this.router.navigate(['/home']))
      ),
    { dispatch: false }
  );

  // This effect ensures the HVAC industry is checked and saved to the selected industries whenever 
  // a user visits this application. This scenario covers users which used other MEP applications beforehand
  // and they will not see the region & industry selection screen when logging in
  ensureHVACIndustryIsSelected$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ApplicationSettingsActionTypes.loadApplicationSettingsSuccess
        ),
        tap((action) => {
          const appSettings = action.applicationSettings;
          if (appSettings.selectedIndustries && !appSettings.selectedIndustries.includes(DiscriminatorIndustry.HVAC)) {
            // If HVAC industry is not already selected, add it and save it in the database
            appSettings.selectedIndustries.push(DiscriminatorIndustry.HVAC);
            this.applicationSettingsFacade.buildApplicationSettingsByRegion(appSettings);
          }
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
