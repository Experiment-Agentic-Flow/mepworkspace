import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
// import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as LayersAction from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadStyles } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/gainsight/model';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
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
    private aptrinsicService: AptrinsicService,
    private tokenParserService: TokenParserService
  ) {}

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

  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        localStorage.removeItem('closeTabs');
        return TermsActions.getAcceptanceTermsStatus(customer.sku, true);
      })
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomerActions.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => {
        return LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType });
      })
    )
  );

  getSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
      map(() => new GetSession())
    )
  );

  loadFeatureFlags$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SessionAcquired),
      mergeMap(() => [
        LicenseActions.loadInitialFeatureFlags(),
        loadScales(),
        LayersAction.initializeLayersForest(),
        loadStyles(),
      ])
    )
  );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
      map(() => new RequestLoadUserSettings())
    )
  );

  dispatchGainSight$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      mergeMap((action) => [OrchestrationActions.sendGainsightInfo(), OrchestrationActions.doWorkBehindFeatureFlag()])
    )
  );

  loggedOut$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.LogoutSuccess),
        withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
        tap(([action, _]) => {
          localStorage.setItem('closeTabs', 'true');
        })
      ),
    { dispatch: false }
  );

  sendGainSightInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(OrchestrationActions.sendGainsightInfo),
        withLatestFrom(
          this.mepAuthenticateFacade.sessionToken$,
          this.licenseFacade.license$,
          this.customerFacade.customer$
        ),
        map(([_, sessionToken, license, customer]) => {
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
          userFields.lastName = userDetails.family_name ?? userDetails['http://wso2.org/claims/lastname'];
          userFields.firstName = userDetails.given_name ?? userDetails['http://wso2.org/claims/firstname'];

          userFields.subscriptionId = license.productSku;
          // Since company settings are not applicable for ECUI, not passing those details
          // userFields.RegionNameCustom = companySettings?.region;
          // userFields.IndustrySettingCustom = companySettings?.industry;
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
}
