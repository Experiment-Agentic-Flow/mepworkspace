import { Injectable } from '@angular/core';
import {
  clearApplicationSettings,
  loadApplicationSettings,
  loadApplicationSettingsSuccess,
  saveApplicationSettingsSuccess,
  selectRegionForApplicationSettings,
  updateApplicationSettingsLoading,
} from '@hcworkspace/shared/application-settings/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesActionTypes } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import {
  DrawingsActionTypes,
  RefreshDrawings,
  UpdateCustomerForDrawingsOfEstimate,
  UpdateCustomerForDrawingsOfEstimateSuccess,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import * as SymbolPointsActions from '@hcworkspace/shared/estimating/symbol-points/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { LicenseActions, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, withLatestFrom } from 'rxjs/operators';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationFacade } from './orchestration.facade';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';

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
      ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
      map(() => loadApplicationSettings())
    )
  );

  clearCompanySettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicenseSuccess),
      map(() => clearApplicationSettings())
    )
  );

  selectRegion$ = createEffect(() =>
    this.actions$.pipe(
      ofType(selectRegionForApplicationSettings),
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
      mergeMap((action) => [
        LayersActions.initializeEstimateTree(),
        AnnotationsActions.updateCurrentAdderOrElevationValue(null)
      ])
    )
  );

  updateCompanySettingsLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrchestrationActions.navigateToHome),
      map(() => updateApplicationSettingsLoading({ isApplicationSettingsPending: false }))
    )
  );

  companySettingsLoadedOrSaved$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadApplicationSettingsSuccess, saveApplicationSettingsSuccess),
      mergeMap((action) => [
        LoginOrchestrationActions.sendGainsightInfo(),
        LicenseActions.loadFeatureFlagsByGroup({ region: action.applicationSettings.region }),
        updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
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
}
