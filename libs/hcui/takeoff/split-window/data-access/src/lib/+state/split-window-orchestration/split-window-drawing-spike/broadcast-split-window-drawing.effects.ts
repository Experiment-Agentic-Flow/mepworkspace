import { Injectable } from '@angular/core';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, tap, withLatestFrom } from 'rxjs/operators';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';

@Injectable()
export class BroadcastSplitWindowDrawingEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {}

  scaleChangeInProgress$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.scaleChangeInProgress),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        tap(([action, _]) =>
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress(action))
        )
      ),
    { dispatch: false }
  );

  scaleChangeSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        tap(([action, _]) =>
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastScaleChangeSuccess(action))
        )
      ),
    { dispatch: false }
  );

  scaleChangeFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        tap(([action, _]) =>
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastScaleChangeFailed(action))
        )
      ),
    { dispatch: false }
  );
}
