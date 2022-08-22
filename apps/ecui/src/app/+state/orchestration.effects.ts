import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { filter, map, tap, withLatestFrom, switchMap } from 'rxjs/operators';
import { LicenseActions, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationFacade } from './orchestration.facade';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import * as SymbolPointsActions from '@hcworkspace/shared/symbol-points/data-access';
import { StylesActionTypes } from '@hcworkspace/shared/styles/data-access';
import * as LayersActions from '@hcworkspace/shared/layers/data-access';
import { EstimatesActionTypes } from '@hcworkspace/ecui/estimates/data-access';
import { of } from 'rxjs';
import { ROUTE_PATHS } from '../app.constants';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private orchestrationFacade: OrchestrationFacade,
    private layersStateService: SharedLayerStateService,
    private licenseFacade: LicenseFacade,
  ) {}

  navigateToLandingPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(LicenseActions.loadInitialFeatureFlagsSuccess),
        tap((action: any) => {
          this.router.navigate([ROUTE_PATHS.LIBRARIES], { state: { waitForResolver: false } });
        }),
      ),
    { dispatch: false }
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

  selectOrCreateEstimate$ = createEffect(() =>
  this.actions$.pipe(
    ofType(EstimatesActionTypes.SelectEstimate, EstimatesActionTypes.EstimateCreated),
    withLatestFrom(this.layersStateService.featureLayers$),
    filter(([action, layersFeature]) => layersFeature),
    map((action) => {
      return LayersActions.initializeEstimateTree();
    })
  )
);
}
