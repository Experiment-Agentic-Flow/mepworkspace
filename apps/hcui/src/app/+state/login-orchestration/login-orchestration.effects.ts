import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tap, map, switchMap, withLatestFrom, mergeMap } from 'rxjs/operators';
import { of } from 'rxjs';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import {
  saveApplicationWbsForest,
  saveApplicationWbsForestSuccess,
} from '@hcworkspace/hcui/application-settings/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/gainsight/model';
import * as McaaActions from '@hcworkspace/hcui/mcaa/data-access';
import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import * as LayersAction from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadCompanyStyles } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import {
  AssembliesActions,
  AssembliesHelper,
  FEA_MEP_CRAFTTABLE,
  FEA_MEP_PRO,
} from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import {
  CustomerActions,
  LicenseActions,
  CustomerFacade,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import * as SymbolPointsActions from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import cloneDeep from 'lodash/cloneDeep';
import * as OrchestrationActions from '../orchestration.actions';
import { OrchestrationFacade } from '../orchestration.facade';
import { environment } from '../../../environments/environment';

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
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private aptrinsicService: AptrinsicService,
    private orchestrationFacade: OrchestrationFacade,
    private tokenParserService: TokenParserService,
    private assembliesHelper: AssembliesHelper
  ) {}

  userAccessError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.loadLicenseFailure, CustomerActions.LoadCustomersToSelectFailure),
        tap(() => this.router.navigate(['apiError']))
      ),
    { dispatch: false }
  );

  applicationSettingsError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadFeatureFlagsFailure, ApplicationSettingsActionTypes.applicationSettingsFailure),
      switchMap(() =>
        of(ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }))
      ),
      tap(() => this.router.navigate(['apiError']))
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

  invalidLicense$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomerActions.NoCustomerAvailable),
        tap(() => {
          this.router.navigate(['invalidLicense']);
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
      mergeMap(() => [
        LicenseActions.loadInitialFeatureFlags(),
        new RequestLoadUserSettings(),
        loadScales(),
        LayersAction.initializeLayersForest(),
        loadCompanyStyles(),
      ])
    )
  );

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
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
      withLatestFrom(this.licenseFacade.featureFlagData$, this.licenseFacade.license$),
      mergeMap(([action, featureFlagData, license]) => {
        const hasFeatureToCreateRootFolders =
          license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1 || license.features.indexOf(FEA_MEP_PRO) > -1;
        const selectedRegionAndIndustriesAreSupported =
          this.assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustriesConfig.regionsIndustries,
            action.applicationSettings.region,
            action.applicationSettings.selectedIndustries
          );
        const canCreateRootFolders =
          featureFlagData.TruEst_AccessCraftTable &&
          hasFeatureToCreateRootFolders &&
          selectedRegionAndIndustriesAreSupported;

        if (canCreateRootFolders) {
          return [
            OrchestrationActions.sendGainsightInfo(),
            LicenseActions.loadFeatureFlagsByGroup({ region: action.applicationSettings.region }),
            ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
            AssembliesActions.createFolderStructure(),
          ];
        }

        const canUseCraftTableAssemblies =
          selectedRegionAndIndustriesAreSupported && featureFlagData.TruEst_CraftTableAssemblyTakeoff;

        if (canUseCraftTableAssemblies) {          
          return [
            OrchestrationActions.sendGainsightInfo(),
            LicenseActions.loadFeatureFlagsByGroup({ region: action.applicationSettings.region }),
            ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
            AssembliesActions.getRootFolders(),
          ];
        }

        return [
          OrchestrationActions.sendGainsightInfo(),
          LicenseActions.loadFeatureFlagsByGroup({ region: action.applicationSettings.region }),
          ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),          
        ];
      })
    )
  );

  navigateToHome$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.navigateToHome),
      tap(() => {
        this.router.navigate(['projects']);
      }),
      switchMap(() =>
        of(ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }))
      )
    )
  );

  featureFlagsByGroupSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadFeatureFlagsByGroupSuccess),
      map(() => {
        return WbsActions.loadWbsReferenceData();
      })
    )
  );

  doWorkBehindFeatureFlag$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.doWorkBehindFeatureFlag),
      map(() => {
        return OrchestrationActions.checkNextActionWithFeatureFlag();
      })
    )
  );

  handleWorkBehindFeatureFlag$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.checkNextActionWithFeatureFlag),
      withLatestFrom(this.orchestrationFacade.actionsWithFeatureFlag$),
      map(([_, actionsWithFeatureFlag]) => {
        const nextActionToDispatch = actionsWithFeatureFlag.find((item) => item.isExecuted === false);
        if (nextActionToDispatch == null) {
          return OrchestrationActions.workBehindFeatureFlagDone();
        }
        return OrchestrationActions.executeActionWithFeatureFlag({ payload: nextActionToDispatch });
      })
    )
  );

  executeActionBehindFeatureFlag$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.executeActionWithFeatureFlag),
      withLatestFrom(this.licenseFacade.featureFlagData$),
      map(([action, featureFlagData]) => {
        if (featureFlagData[action.payload.flag] === true) {
          return action.payload.action;
        }
        return OrchestrationActions.checkNextActionWithFeatureFlag();
      })
    )
  );

  mcaaAuthenticationTokenNotFound$ = createEffect(() =>
    this.actions$.pipe(
      ofType(McaaActions.authenticateMcaaTokenOnLoginCalled, McaaActions.mcaaAuthenticationTokenNotFound),
      map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
    )
  );

  loadSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadSymbolPointsSuccess, SymbolPointsActions.loadSymbolPointsFailure),
      map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
    )
  );

  LoadSelectedSymbolPointIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        SymbolPointsActions.loadSelectedSymbolPointIdsSuccess,
        SymbolPointsActions.loadSelectedSymbolPointIdsFailure
      ),
      map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
    )
  );

  workBehindFeatureFlagDone$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.workBehindFeatureFlagDone),
      map(() => OrchestrationActions.loginAndCustomerSetupDone())
    )
  );

  loginAndCustomerSetupDone$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.loginAndCustomerSetupDone),
      map(() => OrchestrationActions.navigateToHome())
    )
  );

  updateSettingsWithCustomerWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerForestWbsSuccess),
      withLatestFrom(this.appSettingsFacade.applicationSettings$),
      map(([action, applicationSettings]) => {
        const applicationSettingsToUpdate = cloneDeep(applicationSettings);
        applicationSettingsToUpdate.estimationSettings = {
          wbsForestId: action.wbsTreeResponse.forestId,
        };
        return saveApplicationWbsForest({ applicationSettings: applicationSettingsToUpdate });
      })
    )
  );

  updateWbsForestAndAdditionalTrees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.updateWbsForestAndTrees),
      withLatestFrom(this.appSettingsFacade.applicationSettings$),
      map(([action, applicationSettings]) => {
        const applicationSettingsToUpdate = cloneDeep(applicationSettings);
        applicationSettingsToUpdate.estimationSettings = {
          wbsForestId: action.forestId,
        };
        return saveApplicationWbsForest({ applicationSettings: applicationSettingsToUpdate });
      })
    )
  );

  saveCompanyWbsForestSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(saveApplicationWbsForestSuccess),
      map(() => WbsActions.checkAdditionalTreesForForest())
    )
  );

  setCustomerTrees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        WbsActions.createAdditionalTreesForForestSuccess,
        WbsActions.setCustomerTrees,
        WbsActions.additionalTreesForForestChecked
      ),
      map(() => OrchestrationActions.doWorkBehindFeatureFlag())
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
          userFields.lastName = userDetails.family_name ?? userDetails['http://wso2.org/claims/lastname'];
          userFields.firstName = userDetails.given_name ?? userDetails['http://wso2.org/claims/firstname'];
          // don't have sign up date
          // userFields.plan = license.productSku;
          userFields.subscriptionId = license.productSku;
          userFields.RegionNameCustom = companySettings.region;
          userFields.isElectricalUser = companySettings.selectedIndustries.some(
            (x) => x === DiscriminatorIndustry.Electrical
          );
          userFields.isMechanicalUser = companySettings.selectedIndustries.some(
            (x) => x === DiscriminatorIndustry.Mechanical
          );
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

  loginIsValid$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.LoginIsValid),
      map(() => OrchestrationActions.navigateToHome())
    )
  );
}
