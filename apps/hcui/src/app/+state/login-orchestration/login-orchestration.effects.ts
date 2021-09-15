import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, map, switchMap, withLatestFrom, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import {
  AppSettingsActionTypes,
  LoadCompanySettings,
  CompanySettingsLoaded,
  ClearCompanySettings,
  CompanySettingsSaved,
  UpdateCompanySettingsLoading,
  ApplicationSettingsFacade,
  SaveCompanyWbsForest,
} from '@hcworkspace/application-settings';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import * as annotationsActions from '@hcworkspace/shared/annotations/data-access';
import {
  MepAuthenticateFacade,
  MepCredentialService,
  MepAuthenticateActionTypes,
  GetSession,
  LogoutSuccess,
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { AptrinsicService, GainsightAccount, GainsightUser } from '@hcworkspace/gainsight';
import {
  CheckoutLicense,
  ClearCustomerState,
  ClearLicenseState,
  CustomerActionTypes,
  CustomerClaimAdded,
  CustomerFacade,
  CustomerSelected,
  LicenseActionTypes,
  LicenseFacade,
  LoadFeatureFlagsByGroup,
  NewCustomerSelection,
  RequestInitialFeatureFlags,
  RequestTrial,
} from '@hcworkspace/shared/mep-license/data-access';
import * as McaaActions from '@hcworkspace/hcui/mcaa/data-access';
import { OrchestrationFacade } from '../orchestration.facade';
import * as OrchestrationActions from '../orchestration.actions';
import jwt_decode from 'jwt-decode';
import { cloneDeep } from 'lodash';
import * as SymbolPointsActions from '@hcworkspace/shared/symbol-points/data-access';
import * as SettingsActions from '@hcworkspace/shared/user-settings/data-access';
import * as ScalesActions from '@hcworkspace/shared/scales/data-access';
// LoginOrchestrationEffects class is used to handle the actions dispatched in the login+customer selection process
// The login+customer selection process is built in a synchronous way so each action waits for another action to be completely executed before continuing the process
// The action that marks the completion of this process is the action OrchestrationActions.loginAndCustomerSetupDone. This action should always do the redirection to the user home path!

// --> Mechanism for actions dispatched when a feature flag is set <-- :
// For new actions which have to be added in the process behind a feature flag, a generic mechanism was created which uses orchestration initialState with an actionsWithFeatureFlag array as a starting point (see details in orchestration.reducer.ts).
// 1. The action that triggers the mechanism is the OrchestrationActions.doWorkBehindFeatureFlag dispatched after flags are loaded successfully, in featureFlagsByGroupSuccess$ effect.
// 2. OrchestrationActions.doWorkBehindFeatureFlag action will dispatch OrchestrationActions.checkNextActionWithFeatureFlag (doWorkBehindFeatureFlag$ effect).

// 3. On OrchestrationActions.checkNextActionWithFeatureFlag, an "action with feature flag" which was not previously executed will be selected from the orchestration state;
// 3.1. The selected "action with feature flag" will be passed as a payload to OrchestrationActions.executeActionWithFeatureFlag;
// 3.2. If no "action with feature flag" is found, the OrchestrationActions.workBehindFeatureFlagDone will be dispatched.

// 4. On OrchestrationActions.executeActionWithFeatureFlag (executeActionBehindFeatureFlag$ effect) the specific "action with feature flag" will be marked in state as executed;
// 4.1. If the feature flag is set on true, the actual action from the payload will be dispatched;
// 4.2. If the flag is set to false, the OrchestrationActions.checkNextActionWithFeatureFlag action is dispatched so a new "action with feature flag" from state will be selected.

// 5. Each "action with feature flag" executed as a result of executeActionBehindFeatureFlag$ effect has to dispatch OrchestrationActions.checkNextActionWithFeatureFlag when the process for that action/functionality is done (for example when the success action is dispatched)
// 5.1. By dispatching OrchestrationActions.checkNextActionWithFeatureFlag after the process for an action is done, all the "actions with feature flag" will be executed without based on the information from the orchestration state
// 6. Steps 3 and 4 will be executed until all the "actions with feature flag" from state are executed
// 7. The "actions with feature flag" process is considered complete when OrchestrationActions.workBehindFeatureFlagDone is dispatched.
// 8. On OrchestrationActions.workBehindFeatureFlagDone the login+customer selection process is considered complete so the navigation to user home path can be done using the loginAndCustomerSetupDone$ effect

@Injectable()
export class LoginOrchestrationEffects {
  _jwt_decode = jwt_decode;

  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService,
    private licenseFacade: LicenseFacade,
    private customerFacade: CustomerFacade,
    private mcaaFacade: McaaFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private aptrinsicService: AptrinsicService,
    private orchestrationFacade: OrchestrationFacade
  ) {}

  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
    withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
    filter(([_, authenticated]) => !authenticated),
    tap(([action, _]) => {
      this.mcaaFacade.clearMcaaToken();
      this.router.navigate([
        'externalRedirect',
        {
          externalUrl:
            this.mepCredentialService.logoutUrl +
            '?id_token_hint=' +
            (action as LogoutSuccess).payload.idToken +
            '&post_logout_redirect_uri=' +
            this.mepCredentialService.redirectUrl,
        },
      ]);
    })
  );

  @Effect({ dispatch: false })
  userAccessError$ = this.actions$.pipe(
    ofType(
      LicenseActionTypes.LicenseLoadError,
      CustomerActionTypes.CustomerLoadError,
      CustomerActionTypes.CustomerSelectedError
    ),
    tap(() => this.router.navigate(['apiError']))
  );

  @Effect()
  applicationSettingsError$ = this.actions$.pipe(
    ofType(LicenseActionTypes.FeatureFlagError, AppSettingsActionTypes.ApplicationSettingsError),
    switchMap(() => of(new UpdateCompanySettingsLoading(false))),
    tap(() => this.router.navigate(['apiError']))
  );

  @Effect({ dispatch: false })
  createTrialError$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestError),
    tap(() => {
      this.router.navigate(['licenseExpired']);
    })
  );

  @Effect({ dispatch: false })
  sameCustomerSelection$ = this.actions$.pipe(
    ofType(LicenseActionTypes.SameCustomerSelection),
    withLatestFrom(this.licenseFacade.featureProjects$),
    tap(([_,featureProjects]) => {
      const home = featureProjects ? 'projects' : 'estimates';
      this.router.navigate([home]);
    })
  );

  @Effect()
  customerSelection$ = this.actions$.pipe(
    ofType(LicenseActionTypes.NewCustomerSelection),
    map((action: NewCustomerSelection) => new CustomerSelected(action.payload))
  );

  @Effect()
  requestTrial$ = this.actions$.pipe(
    ofType(CustomerActionTypes.NoCustomerAvailable),
    map(() => new RequestTrial())
  );

  @Effect({ dispatch: false })
  trialRequestSuccess$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestSuccess),
    tap(() => this.router.navigate(['customers']))
  );

  @Effect()
  getAcceptanceTermsStatus$ = this.actions$.pipe(
    ofType(LicenseActionTypes.CustomerClaimAdded),
    map((action: CustomerClaimAdded) => TermsActions.getAcceptanceTermsStatus(action.payload))
  );

  @Effect()
  checkoutLicense$ = this.actions$.pipe(
    ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
    withLatestFrom(this.customerFacade.sku$),
    map(([_, sku]) => new CheckoutLicense(sku))
  );

  @Effect()
  clearCompanySettings$ = this.actions$.pipe(
    ofType(LicenseActionTypes.LicenseCheckedOut),
    map(() => new ClearCompanySettings())
  );

  @Effect()
  checkSessionAcquired$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.ClearCompanySettings),
    map(() => new GetSession())
  );

  @Effect()
  fetchFlags$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SessionAcquired),
    map(() => new RequestInitialFeatureFlags())
  );

  @Effect()
  loadSettings$ = this.actions$.pipe(
    ofType(LicenseActionTypes.InitialFeatureFlagSuccess),
    map(() => new LoadCompanySettings())
  );

  @Effect({ dispatch: false })
  navigateEulaPage$ = this.actions$.pipe(
    ofType(TermsActions.userNeedsToAcceptTerms),
    tap(() => this.router.navigate(['eula']))
  );

  @Effect({ dispatch: false })
  selectRegion$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.SelectRegionForCompanySettings),
    tap(() => this.router.navigate(['region']))
  );

  @Effect()
  fetchFlagsByRegion$ = this.actions$.pipe(
    ofType<CompanySettingsLoaded | CompanySettingsSaved>(
      AppSettingsActionTypes.CompanySettingsLoaded,
      AppSettingsActionTypes.CompanySettingsSaved
    ),
    mergeMap((action) => [
      OrchestrationActions.sendGainsightInfo(),
      new LoadFeatureFlagsByGroup(action.payload.region),
      new UpdateCompanySettingsLoading(true),
    ])
  );

  @Effect()
  navigateToHome$ = this.actions$.pipe(
    ofType(OrchestrationActions.navigateToHome),
    withLatestFrom(this.licenseFacade.featureProjects$),
    tap(([_,featureProjects]) => {
      const home = featureProjects ? 'projects' : 'estimates';
      this.router.navigate([home]);
    }),
    switchMap(() => of(new UpdateCompanySettingsLoading(false)))
  );

  @Effect()
  featureFlagsByGroupSuccess$ = this.actions$.pipe(
    ofType(LicenseActionTypes.FeatureFlagsByGroupSuccess),
    map(() => {
      return WbsActions.loadWbsReferenceData();
    })
  );

  @Effect()
  loadWbsReferenceDataSuccess$ = this.actions$.pipe(
    ofType(WbsActions.loadWbsReferenceDataSuccess),
    map(() => {
      return OrchestrationActions.doWorkBehindFeatureFlag();
    })
  );

  @Effect()
  doWorkBehindFeatureFlag$ = this.actions$.pipe(
    ofType(OrchestrationActions.doWorkBehindFeatureFlag),
    map(() => {
      return OrchestrationActions.checkNextActionWithFeatureFlag();
    })
  );

  @Effect()
  handleWorkBehindFeatureFlag$ = this.actions$.pipe(
    ofType(OrchestrationActions.checkNextActionWithFeatureFlag),
    withLatestFrom(this.orchestrationFacade.actionsWithFeatureFlag$),
    map(([_, actionsWithFeatureFlag]) => {
      const nextActionToDispatch = actionsWithFeatureFlag.find((item) => item.isExecuted === false);
      if (nextActionToDispatch == null) {
        return OrchestrationActions.workBehindFeatureFlagDone();
      }
      return OrchestrationActions.executeActionWithFeatureFlag({ payload: nextActionToDispatch });
    })
  );

  @Effect()
  executeActionBehindFeatureFlag$ = this.actions$.pipe(
    ofType(OrchestrationActions.executeActionWithFeatureFlag),
    withLatestFrom(this.licenseFacade.featureFlagData$),
    map(([action, featureFlagData]) => {
      if (featureFlagData[action.payload.flag] === true) {
        return action.payload.action;
      }
      return OrchestrationActions.checkNextActionWithFeatureFlag();
    })
  );

  @Effect()
  mcaaAuthenticationTokenNotFound$ = this.actions$.pipe(
    ofType(McaaActions.authenticateMcaaTokenOnLoginCalled, McaaActions.mcaaAuthenticationTokenNotFound),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  loadAnnotationsTemplateSuccess$ = this.actions$.pipe(
    ofType(annotationsActions.loadAnnotationsTemplateSuccess),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  loadAnnotationsTemplateError$ = this.actions$.pipe(
    ofType(annotationsActions.loadAnnotationsTemplateError),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  userSettings$ = this.actions$.pipe(
    ofType(SettingsActions.LoadUserSettingsSuccess, SettingsActions.LoadUserSettingsFailure),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  loadSymbolPoints$ = this.actions$.pipe(
    ofType(SymbolPointsActions.loadSymbolPointsSuccess, SymbolPointsActions.loadSymbolPointsFailure),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  LoadSelectedSymbolPointIds$ = this.actions$.pipe(
    ofType(
      SymbolPointsActions.loadSelectedSymbolPointIdsSuccess,
      SymbolPointsActions.loadSelectedSymbolPointIdsFailure
    ),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  LoadScales$ = this.actions$.pipe(
    ofType(ScalesActions.loadScalesSuccess, ScalesActions.loadScalesError),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  workBehindFeatureFlagDone$ = this.actions$.pipe(
    ofType(OrchestrationActions.workBehindFeatureFlagDone),
    map(() => OrchestrationActions.loginAndCustomerSetupDone())
  );

  @Effect()
  loginAndCustomerSetupDone$ = this.actions$.pipe(
    ofType(OrchestrationActions.loginAndCustomerSetupDone),
    map(() => OrchestrationActions.navigateToHome())
  );

  @Effect()
  updateSettingsWithCustomerWbsForest$ = this.actions$.pipe(
    ofType(WbsActions.createCustomerForestWbsSuccess),
    withLatestFrom(this.appSettingsFacade.companySettings$),
    map(([action, companySettings]) => {
      const companySettingsToUpdate = cloneDeep(companySettings);
      companySettingsToUpdate.estimationSettings = {
        wbsForestId: action.wbsTreeResponse.forestId,
      };
      return new SaveCompanyWbsForest(companySettingsToUpdate);
    })
  );

  @Effect()
  updateWbsForestAndAdditionalTrees$ = this.actions$.pipe(
    ofType(WbsActions.updateWbsForestAndTrees),
    withLatestFrom(this.appSettingsFacade.companySettings$),
    map(([action, companySettings]) => {
      const companySettingsToUpdate = cloneDeep(companySettings);
      companySettingsToUpdate.estimationSettings = {
        wbsForestId: action.forestId,
      };
      return new SaveCompanyWbsForest(companySettingsToUpdate);
    })
  );

  @Effect()
  saveCompanyWbsForestSuccess$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.SaveCompanyWbsForestSuccess),
    map(() => WbsActions.checkAdditionalTreesForForest())
  );

  @Effect()
  setCustomerTrees$ = this.actions$.pipe(
    ofType(
      WbsActions.createAdditionalTreesForForestSuccess,
      WbsActions.setCustomerTrees,
      WbsActions.additionalTreesForForestChecked
    ),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  setToken$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SetToken),
    mergeMap(() => [new ClearCustomerState(), new ClearLicenseState()])
  );

  @Effect()
  clearCustomerState$ = this.actions$.pipe(
    ofType(CustomerActionTypes.ClearCustomerState),
    map(() => OrchestrationActions.navigateToCustomers())
  );

  @Effect({ dispatch: false })
  sendGainSightInfo$ = this.actions$.pipe(
    ofType(OrchestrationActions.sendGainsightInfo),
    withLatestFrom(
      this.mepAuthenticateFacade.sessionToken$,
      this.licenseFacade.license$,
      this.customerFacade.customer$,
      this.appSettingsFacade.companySettings$
    ),
    map(([_, sessionToken, license, customer, companySettings]) => {
      const userFields = new GainsightUser();
      let userDetails;

      try {
        userDetails = this._jwt_decode<{
          given_name;
          family_name;
          ['http://wso2.org/claims/firstname'];
          ['http://wso2.org/claims/lastname'];
        }>(sessionToken.jwt);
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
      // don't have sign up date
      // userFields.plan = license.productSku;
      userFields.subscriptionId = license.productSku;
      userFields.RegionNameCustom = companySettings.region;
      userFields.IndustrySettingCustom = companySettings.industry;
      userFields.BrowserLanguage = getBrowserCultureLang();

      const accountFields = new GainsightAccount();
      accountFields.id = customer.accountId;
      accountFields.name = customer.accountName;
      accountFields.Program = customer.sku;

      this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
    })
  );

  @Effect()
  loginIsValid$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LoginIsValid),
    map(() => OrchestrationActions.navigateToHome())
  );

  @Effect({ dispatch: false })
  navigateToCustomers$ = this.actions$.pipe(
    ofType(OrchestrationActions.navigateToCustomers),
    tap(() => this.router.navigate(['customers']))
  );
}
