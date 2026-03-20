import { computed, inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as MepAuthenticateActions from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MepAuthenticateFacade, TokenParserService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CustomerActions, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { loadUserProfile } from '@hcworkspace/shared/user-profile/data-access';
import { UserProfileConfigService } from '@hcworkspace/shared/user-profile/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { filter, map, mergeMap, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import * as LoginOrchestrationActions from './login-orchestration.actions';
import { FeatureFlags } from '../../flags';

@Injectable()
export class LoginOrchestrationEffects {
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly userProfileConfigService = inject(UserProfileConfigService);

  readonly isNewUserProfileFFEnabled = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_LC_ProfilePanelUpdate);
  readonly isNewUserProfileEnabled = this.userProfileConfigService.isNewUserProfileEnabled;
  readonly shouldLoadUserProfile = computed(() => this.isNewUserProfileFFEnabled() && this.isNewUserProfileEnabled());

  constructor(
    private actions$: Actions,
    private router: Router,
    private tokenParserService: TokenParserService,
    private aptrinsicService: AptrinsicService,
    private authenticateFacade: MepAuthenticateFacade,
    private stateService: StateService,
    private mepFeatureService: MepFeatureService
  ) {}

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActions.MepAuthenticateActionTypes.SetToken),
      mergeMap(() => [CustomerActions.ClearCustomerState(), LicenseActions.clearLicenseState()])
    )
  );

  loadProfileAfterAuthentication$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MepAuthenticateActions.MepAuthenticateActionTypes.SetToken,
        MepAuthenticateActions.MepAuthenticateActionTypes.SessionAcquired,
        MepAuthenticateActions.MepAuthenticateActionTypes.AuthenticatedLogin
      ),
      tap(
        (
          action: { type: string } //TODO: should be removed the console.logs
        ) => console.log(`Authentication successful [${action.type}], checking if we should load user profile...`)
      ),
      switchMap(() =>
        this.featureFlagsApi.flagsByGroupLoaded$.pipe(
          filter((loaded) => {
            console.log(`flagsByGroupLoaded: ${loaded}`);
            return loaded;
          }),
          take(1),
          filter(() => {
            console.log(`shouldLoadUserProfile: ${this.shouldLoadUserProfile()}`);
            return this.shouldLoadUserProfile();
          }),
          map(() => loadUserProfile())
        )
      )
    )
  );

  clearCustomerState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.ClearCustomerState),
      map(() => LicenseActions.checkFlagAvailability())
    )
  );

  checkFlagAvailability$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.checkFlagAvailability),
      switchMap(() =>
        this.mepFeatureService
          .isAvailableFeatureFlag('TruEst_DEV_EMSv4')
          .pipe(map((data) => LicenseActions.checkFlagAvailabilitySuccess({ isAvailable: data })))
      )
    )
  );

  checkFlagAvailabilitySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.checkFlagAvailabilitySuccess),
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
        ofType(TermsOfServiceEvents.userNeedsToAcceptTerms),
        tap(() => this.router.navigate(['eula']))
      ),
    { dispatch: false }
  );

  logoutWhenLicenseRenewFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.renewLicenseFailureCausedByInactivity, LicenseActions.renewLicenseFailure),
      switchMap(() => of(new MepAuthenticateActions.Logout()))
    )
  );

  deleteLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActions.MepAuthenticateActionTypes.DeleteLicense),
      withLatestFrom(this.stateService.license$),
      map(([_, license]) => LicenseActions.deleteLicense({ licenseId: license.id }))
    )
  );

  sendGainSightInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LoginOrchestrationActions.sendGainsightInfo),
        withLatestFrom(
          this.authenticateFacade.sessionToken$,
          this.stateService.customer$,
          this.stateService.applicationSettings$,
          this.stateService.license$,
          this.stateService.subscriptionIdSKU$
        ),
        map(([_, sessionToken, customer, companySettings, license, subscriptionIdSKU]) => {
          const userFields = new GainsightUser();
          let userDetails;
          try {
            userDetails = this.tokenParserService.decodeJwtClaims(sessionToken.jwt);
          } catch {
            userDetails = {
              // eslint-disable-next-line @typescript-eslint/naming-convention
              given_name: 'unknown',
              // eslint-disable-next-line @typescript-eslint/naming-convention
              family_name: 'unknown',
            };
          }

          userFields.id = sessionToken.uuid;
          userFields.email = sessionToken.email;
          userFields.lastName = userDetails.family_name;
          userFields.firstName = userDetails.given_name;

          userFields.subscriptionId = license?.productSku;
          userFields.RegionNameCustom = companySettings.region;
          userFields.BrowserLanguage = getBrowserCultureLang();

          if (subscriptionIdSKU) {
            userFields[subscriptionIdSKU] = userFields.subscriptionId;
          }

          const accountFields = new GainsightAccount();
          accountFields.id = customer.accountId;
          accountFields.name = customer.accountName;
          accountFields.Program = customer.sku;

          this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
        })
      ),
    { dispatch: false }
  );
}
