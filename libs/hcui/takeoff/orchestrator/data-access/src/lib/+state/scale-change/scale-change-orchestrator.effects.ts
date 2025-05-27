import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as TakeoffOrchestratorActions from '../takeoff-orchestrator.actions';
import { catchError, concatMap, map, retry, switchMap, take } from 'rxjs/operators';
import { of, throwError } from 'rxjs';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable()
export class ScaleChangeOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private estimateLineItemService: EstimateLineItemService,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  updateLineItemsForScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.updateScale, EstimateActions.updateEstimateItemsScale),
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
          map((_) => {
            return TakeoffOrchestratorActions.updateScaleSuccess({ drawingId: action.drawingId });
          }),
          catchError((_) => {
            return of(TakeoffOrchestratorActions.updateScaleFailure({ message: null }));
          })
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
