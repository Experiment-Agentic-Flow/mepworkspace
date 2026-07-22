import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import * as ApplicationSettingsActions from '@hcworkspace/shared/application-settings/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { UserProfileCommands } from '@hcworkspace/shared/user-profile/api';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceCommands, TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { ROUTE_PATHS } from '../../app.constants';
import * as OrchestrationActions from '../orchestration.actions';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private estimatesFacade: EstimatesFacade,
    private aptrinsicService: AptrinsicService,
    private tokenParserService: TokenParserService
  ) {}

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.sameCustomerSelection),
        tap(() => this.router.navigate([ROUTE_PATHS.ESTIMATES]))
      ),
    { dispatch: false }
  );

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.newCustomerSelection),
      map((action) => CustomerActions.CustomerSelected({ customer: action.customer }))
    )
  );

  invalidLicense$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomerActions.NoCustomerAvailable),
        tap(() => this.router.navigate([ROUTE_PATHS.INVALID_LICENSE]))
      ),
    { dispatch: false }
  );

  userAccessError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.loadLicenseFailure, CustomerActions.LoadCustomersToSelectFailure),
        tap(() => this.router.navigate([ROUTE_PATHS.API_ERROR]))
      ),
    { dispatch: false }
  );

  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        return TermsOfServiceCommands.getAcceptanceTermsStatus(customer.sku, true);
      })
    )
  );

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => ApplicationSettingsActions.clearApplicationSettings())
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      tap((_) => {
        this.clearCustomerData();
      }),
      map(([_, customer]) => {
        return LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType });
      })
    )
  );

  getSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsOfServiceEvents.userHasAcceptedTerms, TermsOfServiceEvents.acceptedTermsSuccess),
      map(() => new GetSession())
    )
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      mergeMap(() => [
        FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }),
        loadScales(),
        LayersActions.initializeLayerTemplatesForest(),
      ])
    )
  );

  loadProfileAfterAuthentication$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.AuthenticatedLogin),
      map(() => UserProfileCommands.loadUserProfile())
    )
  );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadInitialFeatureFlagsSuccess),
      map(() => new RequestLoadUserSettings())
    )
  );

  // Load the company application settings after login so we know whether a region has been set yet.
  // When no region is stored (first login for the company) the shared settings effect responds with
  // `selectRegionForApplicationSettings`, which routes the user to the region-selection dialog below.
  loadApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FeatureFlagsActions.loadInitialFeatureFlagsSuccess),
      map(() => ApplicationSettingsActions.loadApplicationSettings())
    )
  );

  selectRegion$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ApplicationSettingsActions.selectRegionForApplicationSettings),
        tap(() => this.router.navigate([ROUTE_PATHS.REGION]))
      ),
    { dispatch: false }
  );

  applicationSettingsError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        FeatureFlagsActions.loadFeatureFlagsFailure,
        ApplicationSettingsActions.loadApplicationSettingsFailure,
        ApplicationSettingsActions.applicationSettingsFailure
      ),
      switchMap(() =>
        of(ApplicationSettingsActions.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }))
      ),
      tap(() => this.router.navigate([ROUTE_PATHS.API_ERROR]))
    )
  );

  sendGainSightInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.sendGainsightInfo),
        withLatestFrom(
          this.mepAuthenticateFacade.sessionToken$,
          this.licenseFacade.license$,
          this.customerFacade.customer$,
          this.appSettingsFacade.applicationSettings$
        ),
        map(([_, sessionToken, license, customer, companySettings]) => {
          const userFields = new GainsightUser();
          let userDetails;
          try {
            userDetails = this.tokenParserService.decodeJwtClaims(sessionToken.jwt);
          } catch {
            userDetails = {
              given_name: 'unknown',
              family_name: 'unknown',
            };
          }

          userFields.id = sessionToken.uuid;
          userFields.email = sessionToken.email;
          userFields.lastName = userDetails.family_name;
          userFields.firstName = userDetails.given_name;

          userFields.subscriptionId = license.productSku;
          userFields['estimationconstructSku'] = userFields.subscriptionId;
          userFields.RegionNameCustom = companySettings.region;
          userFields.BrowserLanguage = getBrowserCultureLang();

          const accountFields = new GainsightAccount();
          accountFields.id = customer.accountId;
          accountFields.name = customer.accountName;
          accountFields.Program = customer.sku;

          this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
        })
      ),
    { dispatch: false }
  );

  private clearCustomerData() {
    this.estimatesFacade.clearEstimatesState();
  }
}
