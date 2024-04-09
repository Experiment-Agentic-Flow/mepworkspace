import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as MepAuthenticateActions from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MepAuthenticateFacade, TokenParserService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CustomerActions, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';

import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import * as LoginOrchestrationActions from './login-orchestration.actions';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { MepFeatureService } from '@hcworkspace/shared/feature-flags/data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private tokenParserService: TokenParserService,
    private aptrinsicService: AptrinsicService,
    private authenticateFacade: MepAuthenticateFacade,
    private stateService: StateService,
    private mepFeatureService: MepFeatureService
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
        ofType(TermsActions.userNeedsToAcceptTerms),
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

  clearToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActions.MepAuthenticateActionTypes.CLEAR_TOKEN),
      withLatestFrom(this.stateService.clearLocalStorage$ ?? of(false)),
      map(([_, clearLocalStorage]) => new MepAuthenticateActions.ClearTokenUnderFeatureFlag(clearLocalStorage))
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
          this.stateService.applicationId$
        ),
        map(([_, sessionToken, customer, companySettings, license, applicationId]) => {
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

          userFields.isElectricalUser = companySettings.selectedIndustries.some(
            (x) => x === DiscriminatorIndustry.Electrical
          );
          userFields.isMechanicalUser = companySettings.selectedIndustries.some(
            (x) => x === DiscriminatorIndustry.Mechanical
          );
          userFields.BrowserLanguage = getBrowserCultureLang();
          setSKUByAppId(userFields, applicationId);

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


function setSKUByAppId(userFields: GainsightUser, applicationId: string) {

  switch (applicationId) {
    case 'mep': {
      userFields.estimationmepSku = userFields.subscriptionId;
      break;
    }
    case 'livecount-next': {
      userFields.livecountSku = userFields.subscriptionId;
      break;
    }
    case 'craft-table': {
      userFields.workbenchSku = userFields.subscriptionId;
      break;
    }
    case 'EstimationConstruct': {
      userFields.estimationconstructSku = userFields.subscriptionId;
      break;
    }
    default: {
      break;
    }
  }
  return userFields;
}
