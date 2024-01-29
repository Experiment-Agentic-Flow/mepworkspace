import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class SplitWindowUpdateScaleOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade
  ) {}

  broadcastUpdateScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale),
      map((action) => {
        return TakeoffOrchestratorActions.updateScale({
          drawingId: action.payload.drawingId,
          scaleMultiplierRatio: action.payload.scaleMultiplier,
        });
      })
    )
  );

  measureTypeChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TakeoffActions.MeasureTakeoffAction.measureTypeSelected,
          TakeoffActions.CoreTakeoffAction.measureTypeChanged
        ),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
              measureType: action.measureType,
            })
          );
        })
      ),
    { dispatch: false }
  );

  lengthCleared$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastLengthCleared());
        })
      ),
    { dispatch: false }
  );

  countCleared$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffMeasureActions.MeasureTakeoffAction.countCleared),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCountCleared());
        })
      ),
    { dispatch: false }
  );
}
