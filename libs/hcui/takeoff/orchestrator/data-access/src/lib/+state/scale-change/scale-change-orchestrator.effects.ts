import { Injectable } from '@angular/core';
import { SplitWindowDrawingApi } from '@hcworkspace/hcui/takeoff/split-window/api';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of, throwError } from 'rxjs';
import { catchError, concatMap, switchMap, take } from 'rxjs/operators';
import * as TakeoffOrchestratorActions from '../takeoff-orchestrator.actions';

@Injectable()
export class ScaleChangeOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private estimateLineItemService: EstimateLineItemService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private splitWindowDrawingApi: SplitWindowDrawingApi
  ) {}

  // TO DO:
  // After TruEst_DEV_ScaleChange is deleted, this effect class need to be removed.
  updateLineItemsForScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DrawingsEvents.scaleChanged),
      concatMap((action) => {
        const drawingId = action.drawingId;
        const scaleMultiplierRatio = action.scaleMultiplierRatio;
        const inputs$ = of({ drawingId, scaleMultiplierRatio });
        const updateEstimateLineItem$ = inputs$.pipe(
          take(1),
          switchMap(({ drawingId, scaleMultiplierRatio }) =>
            this.estimateLineItemService.updateEstimateItemsOnScaleChange(drawingId, scaleMultiplierRatio).pipe(
              catchError((error) => {
                this.toastService.error(
                  this.translocoService.translate(
                    'takeoffOrchestrator.scaleChange.failedScaleChangeQuantityUpdateOnEstimateItems'
                  )
                );
                return throwError(() => new Error(error));
              })
            )
          )
        );
        
        return updateEstimateLineItem$.pipe(
          switchMap((_) =>
            this.splitWindowDrawingApi.isPrimaryDrawingDetached$.pipe(
              take(1),
              switchMap((isDetached) => {
                if (isDetached) {
                  return [
                    TakeoffOrchestratorEvents.updateScaleSuccess({ drawingId: action.drawingId }),
                  ];
                } else {
                  return [TakeoffOrchestratorActions.updateScaleSuccess({ drawingId: action.drawingId })];
                }
              })
            )
          ),
          catchError((_) => of(TakeoffOrchestratorActions.updateScaleFailure({ message: null })))
        );
      })
    )
  );

  updateScaleSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateScaleSuccess),
      switchMap((action) => {
        return of(TakeoffOrchestratorActions.updateScaleCompleted());
      })
    )
  );
}
