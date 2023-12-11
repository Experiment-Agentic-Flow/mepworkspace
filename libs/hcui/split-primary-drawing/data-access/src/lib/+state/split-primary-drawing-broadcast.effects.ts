import { Injectable } from '@angular/core';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { tap } from 'rxjs/operators';
import * as SplitPrimaryDrawingBroadcastActions from './split-primary-drawing-broadcast.actions';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';

@Injectable()
export class SplitPrimaryDrawingBroadcastEffects {
  constructor(private actions$: Actions, private broadcastService: BroadcastService) {}

  broadcastActions$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.combinePrimaryDrawing),
        tap((_) => this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCombinePrimaryDrawing()))
      ),
    { dispatch: false }
  );
}
