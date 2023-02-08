import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesActionTypes } from '@hcworkspace/ecui/shared/estimates/data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StylesActionTypes } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import * as SymbolPointsActions from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, take, tap, withLatestFrom } from 'rxjs/operators';
import { ROUTE_PATHS } from '../app.constants';
import { SharedLayerStateService } from '../module-services/shared-layer-state.service';
import * as OrchestrationActions from './orchestration.actions';
import { OrchestrationFacade } from './orchestration.facade';
import { UserAppSettingManager } from "@hcworkspace/ecui/shared/components";
import * as UserSettingsActions from '@hcworkspace/shared/platform/user-settings-data-access';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private orchestrationFacade: OrchestrationFacade,
    private layersStateService: SharedLayerStateService,
    private licenseFacade: LicenseFacade,
    private userAppSettingManager: UserAppSettingManager
  ) {}

  navigateToLandingPage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UserSettingsActions.LoadUserSettingsSuccess),
        tap((action: any) => {
            let selectedNavMenu: string;
            this.userAppSettingManager.getSettings().pipe(take(1)).subscribe((userDataModelValue) => {
              selectedNavMenu = userDataModelValue.selectedNavMenu;
            });
            if(selectedNavMenu && selectedNavMenu !== ROUTE_PATHS.DRAWINGS) {
              this.router.navigate([selectedNavMenu]);
            }
            else {
              this.router.navigate([ROUTE_PATHS.ESTIMATES], { state: { waitForResolver: false } });
            }
        })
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
