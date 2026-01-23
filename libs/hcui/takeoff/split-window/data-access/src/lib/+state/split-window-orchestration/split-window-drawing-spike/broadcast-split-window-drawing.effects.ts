import { Injectable } from '@angular/core';
import { SplitWindowDrawingCommands } from '@hcworkspace/hcui/takeoff/split-window/api';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../../split-window-drawing-broadcast.actions';

@Injectable()
export class BroadcastSplitWindowDrawingEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService
  ) {}

  scaleChangeInProgress$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingCommands.scaleChangeInProgress),
        map((action) => this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress(action)))
      ),
    { dispatch: false }
  );
}
