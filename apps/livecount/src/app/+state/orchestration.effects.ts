import { Injectable } from '@angular/core';
import {
  AppSettingsActionTypes,
  ClearCompanySettings,
  CompanySettingsLoaded,
  CompanySettingsSaved,
  LoadCompanySettings,
  UpdateCompanySettingsLoading,
} from '@hcworkspace/application-settings';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  DrawingsActionTypes,
  RefreshDrawings,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateSuccess,
} from '@hcworkspace/shared/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import * as LayersActions from '@hcworkspace/shared/layers/data-access';
import {
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/mep-license-v3/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StylesActionTypes } from '@hcworkspace/shared/styles/data-access';
import * as SymbolPointsActions from '@hcworkspace/shared/symbol-points/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, withLatestFrom } from 'rxjs/operators';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationFacade } from './orchestration.facade';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/gainsight/model';
import { TokenParserService } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private orchestrationFacade: OrchestrationFacade,
    private layersStateService: SharedLayerStateService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private tokenParserService: TokenParserService,
    private aptrinsicService: AptrinsicService,
  ) {}

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
      map(() => new LoadCompanySettings())
    )
  );

  clearCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => new ClearCompanySettings())
    )
  );

  selectRegion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AppSettingsActionTypes.SelectRegionForCompanySettings),
      map(() => OrchestrationActions.navigateToRegion())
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

  loadSymbolPoints$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SymbolPointsActions.loadSymbolPointsSuccess, SymbolPointsActions.loadSymbolPointsFailure),
      map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
    )
  );

  loadStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActionTypes.loadStylesSuccess, StylesActionTypes.loadStylesError),
      map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
    )
  );

  loadSelectedSymbolPointIds$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        SymbolPointsActions.loadSelectedSymbolPointIdsSuccess,
        SymbolPointsActions.loadSelectedSymbolPointIdsFailure
      ),
      map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
    )
  );

  initializeLayersForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeLayersForestSuccess, LayersActions.initializeLayersForestFailure),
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

  selectOrCreateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectEstimate, EstimateActions.selectNextEstimate, EstimateActions.createEstimateSuccess),
      withLatestFrom(this.layersStateService.featureLayers$),
      filter(([action, layersFeature]) => layersFeature),
      map((action) => {
        return LayersActions.initializeEstimateTree();
      })
    )
  );

  updateCompanySettingsLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.navigateToHome),
      map(() => new UpdateCompanySettingsLoading(false))
    )
  );

  companySettingsLoadedOrSaved$ = createEffect(() =>
    this.actions$.pipe(
      ofType<CompanySettingsLoaded | CompanySettingsSaved>(
        AppSettingsActionTypes.CompanySettingsLoaded,
        AppSettingsActionTypes.CompanySettingsSaved
      ),
      mergeMap((action) => [
        OrchestrationActions.sendGainsightInfo(),
        LicenseActions.loadFeatureFlagsByGroup({ region: action.payload.region }),
        new UpdateCompanySettingsLoading(true),
      ])
    )
  );

  loadFeatureFlagsByGroupSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadFeatureFlagsByGroupSuccess),
      map(() => {
        return OrchestrationActions.doWorkBehindFeatureFlag();
      })
    )
  );

  selectNextEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectNextEstimate),
      withLatestFrom(this.estimatesFacade.selectedEstimate$),
      map(([_action, selectedEstimate]) => {
        return new UpdateCustomerForDrawingsOfEstimate(selectedEstimate.id);
      })
    )
  );

  updateCustomerForDrawingsOfEstimateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType<UpdateCustomerForDrawingsOfEstimateSuccess>(
        DrawingsActionTypes.UpdateCustomerForDrawingsOfEstimateSuccess
      ),
      filter((action) => action.drawingsUpdatedCount > 0),
      withLatestFrom(this.estimatesFacade.selectedEstimate$),
      filter(([action, selectedEstimate]) => selectedEstimate && action.estimateId === selectedEstimate.id),
      map(([_action, selectedEstimate]) => {
        return new RefreshDrawings(selectedEstimate.id);
      })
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
          userFields.IndustrySettingCustom = companySettings.industry;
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
