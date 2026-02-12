import { inject, Injectable } from '@angular/core';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import * as SplitWindowDrawingBroadcastActions from '../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';

@Injectable()
export class SplitWindowUpdateOrchestratorEffects {
  private readonly actions$ = inject(Actions);
  private readonly broadcastService = inject(BroadcastService);
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);

  updateTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess(action.annotationGroupSaveObjects)
          );
        })
      ),
    { dispatch: false }
  );
}
