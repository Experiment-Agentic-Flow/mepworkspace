import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, tap } from 'rxjs/operators';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';

@Injectable()
export class SplitPrimaryDrawingBroadcastEffects {
  constructor(private actions$: Actions, private broadcastService: BroadcastService) {}

  onMessage$ = createEffect(() =>
    this.broadcastService.onMessage$.pipe(
      filter(({ type }) => type === SplitPrimaryDrawingActions.combinePrimaryDrawing.type),
      map((action) => ({
        ...action,
        type: `[Broadcasted ${action.type.replace(/\[/g, '')}`,
      }))
    )
  );

  broadcastActions$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.combinePrimaryDrawing),
        tap((action) => this.broadcastService.publish(action))
      ),
    { dispatch: false }
  );
}
