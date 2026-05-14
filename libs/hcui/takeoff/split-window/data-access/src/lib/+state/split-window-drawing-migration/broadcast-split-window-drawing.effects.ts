import { inject, Injectable } from '@angular/core';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, tap, withLatestFrom } from 'rxjs/operators';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';

@Injectable()
export class BroadcastSplitWindowDrawingEffects {
  private readonly actions$ = inject(Actions);
  private readonly broadcastService = inject(BroadcastService);
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);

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

  updateTakeoffInProgress$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffInProgress),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        tap(([action, _]) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffInProgress({
              updateTakeoffInformation: action.updateTakeoffInformation,
            })
          )
        )
      ),
    { dispatch: false }
  );

  updateTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        tap(([action, _]) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess(action.annotationGroupSaveObjects)
          )
        )
      ),
    { dispatch: false }
  );

  updateTakeoffFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffFailed),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        tap(([action, _]) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffFailed({
              updateTakeoffErrorInformation: action.updateTakeoffErrorInformation,
            })
          )
        )
      ),
    { dispatch: false }
  );
}
