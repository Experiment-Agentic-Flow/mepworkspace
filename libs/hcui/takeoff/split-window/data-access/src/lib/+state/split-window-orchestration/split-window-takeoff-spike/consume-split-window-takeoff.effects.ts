import { Injectable } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap } from 'rxjs/operators';
import { SplitWindowBroadcastActions as SplitWindowDrawingBroadcastActions } from '../../split-window-drawing-broadcast.actions';

@Injectable()
export class ConsumeSplitWindowTakeoffEffects {
  constructor(private actions$: Actions) {}

  scaleChangeInProgress$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastScaleChangeInProgress),
      map((action) => {
        return DrawingCommands.scaleChangeInProgress({
          newScale: action.newScale,
          drawing: action.drawing,
          scaleMultiplier: action.scaleMultiplierRatio,
        });
      })
    )
  );

  scaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastScaleChangeSuccess),
      mergeMap((action) => {
        return [
          AnnotationCommands.reloadAnnotationGroups(),
          DrawingCommands.applyScaleChange({
            drawingId: action.drawingId,
            newScale: action.newScale,
          }),
        ];
      })
    )
  );

  scaleChangeFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastScaleChangeFailed),
      mergeMap((action) => {
        return [
          DrawingCommands.revertScaleChange({
            drawingId: action.drawingId,
          }),
        ];
      })
    )
  );
}
