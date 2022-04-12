import { Injectable } from '@angular/core';
import {
  AppSettingsActionTypes,
  ClearCompanySettings,
  CompanySettingsLoaded,
  CompanySettingsSaved,
  LoadCompanySettings,
  UpdateCompanySettingsLoading,
} from '@hcworkspace/application-settings';
import {
  DrawingsActionTypes,
  RefreshDrawings,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateSuccess,
} from '@hcworkspace/shared/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import * as LayersActions from '@hcworkspace/shared/layers/data-access';
import {
  LicenseFacade,
  loadFeatureFlagsByGroup,
  loadFeatureFlagsByGroupSuccess,
  loadInitialFeatureFlagsSuccess,
  loadLicenseSuccess,
} from '@hcworkspace/shared/mep-license-v3/data-access';
import { StylesActionTypes } from '@hcworkspace/shared/styles/data-access';
import * as SymbolPointsActions from '@hcworkspace/shared/symbol-points/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, withLatestFrom } from 'rxjs/operators';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationFacade } from './orchestration.facade';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private orchestrationFacade: OrchestrationFacade,
    private layersStateService: SharedLayerStateService
  ) {}

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadInitialFeatureFlagsSuccess),
      map(() => new LoadCompanySettings())
    )
  );

  clearCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadLicenseSuccess),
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
        loadFeatureFlagsByGroup({ region: action.payload.region }),
        new UpdateCompanySettingsLoading(true),
      ])
    )
  );

  loadFeatureFlagsByGroupSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadFeatureFlagsByGroupSuccess),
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
}
