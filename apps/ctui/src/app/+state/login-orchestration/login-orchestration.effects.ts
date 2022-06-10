import { switchMap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { map, mergeMap, tap, withLatestFrom, filter } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { MepAuthenticateActionTypes, GetSession, SetToken, TokenRefreshSuccess, MepAuthenticateFacade, TokenParserService } from '@hcworkspace/shared/mep-authenticate/data-access';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { AssembliesActions } from '@hcworkspace/shared/assemblies/data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import * as LicenseActionTypes from '@hcworkspace/shared/mep-license-v3/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/gainsight/model';
import { getBrowserCultureLang } from '@ngneat/transloco';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private customerFacade: CustomerFacade, private authenticateFacade: MepAuthenticateFacade, private tokenParserService: TokenParserService, private appSettingsFacade: ApplicationSettingsFacade, private aptrinsicService: AptrinsicService
  ) { }

  sameCustomerSelection$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActionTypes.sameCustomerSelection),
        tap(() => this.router.navigate(['assemblies']))
      ),
      { dispatch: false }
  );

  clearApplicationSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.loadLicenseSuccess),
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
      map(() => LicenseActionTypes.loadInitialFeatureFlags())
    )
  );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.loadInitialFeatureFlagsSuccess),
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
          LicenseActionTypes.loadFeatureFlagsByGroup({ region: action.applicationSettings.region }),
          ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
          AssembliesActions.createFolderStructure()
        ])
      )
  );

  navigateToHome$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createFolderStructureSuccess),
        tap(() => this.router.navigate(['assemblies']))
      ),
    { dispatch: false }
  );

  dispatchGainSight$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
          ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
        ),
        switchMap((action) => [
          LoginOrchestrationActions.sendGainsightInfo(),
        ]),
      )
  );

  customerSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.newCustomerSelection),
      map((action) => LicenseActionTypes.CustomerSelected({ customer: action.customer }))
    )
  );

  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => LicenseActionTypes.loadLicense({ customerId: customer.id, licenseType: customer.licenseType }))
    )
  );


  getAcceptanceTermsStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActionTypes.CustomerSelected),
      withLatestFrom(this.customerFacade.customer$),
      map(([_, customer]) => TermsActions.getAcceptanceTermsStatus(customer.sku, true))
    )
  );

  configureAssetManager$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MepAuthenticateActionTypes.SetToken,
        MepAuthenticateActionTypes.TokenRefreshSuccess
      ),
      map((action: SetToken | TokenRefreshSuccess) => {
        return action instanceof TokenRefreshSuccess ? action.payload.refreshedToken : action.payload;
      }),
      filter((sessionToken) => sessionToken && !!sessionToken.idToken),
      map(sessionToken => {
        return AssembliesActions.setAssetManager({ accessToken: sessionToken.accessToken, idToken: sessionToken.idToken })
      })
    )
  );

  sendGainSightInfo$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LoginOrchestrationActions.sendGainsightInfo),
        withLatestFrom(
          this.authenticateFacade.sessionToken$,
          this.customerFacade.customer$,
          this.appSettingsFacade.applicationSettings$,
        ),
        map(([_, sessionToken, customer, companySettings]) => {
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

          userFields.RegionNameCustom = companySettings.region;
          userFields.IndustrySettingCustom = companySettings.industry;
          userFields.BrowserLanguage = getBrowserCultureLang();

          const accountFields = new GainsightAccount();
          accountFields.id = customer.id;
          accountFields.name = customer.name;
          accountFields.Program = customer.sku;

          this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
        })
      ),
    { dispatch: false }
  );
}
