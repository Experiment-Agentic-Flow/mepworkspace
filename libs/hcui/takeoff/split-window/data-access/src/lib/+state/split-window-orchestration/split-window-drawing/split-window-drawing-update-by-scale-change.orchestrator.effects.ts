import { Injectable } from '@angular/core';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap } from 'rxjs';
import * as SplitWindowDrawingBroadcastActions from '../../split-window-drawing-broadcast.actions';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCommands } from 'libs/shared/estimating/drawings/api/src/drawings-commands.actions';

@Injectable({
  providedIn: 'root',
})
export class SplitWindowDrawingUpdateByScaleChangeOrchestratorEffects {
  constructor(private actions$: Actions) {}

  broadcastUpdateTakeoffByScaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChangeSuccess),
      mergeMap((action) => [
        AnnotationCommands.reloadAnnotationGroups(),
        DrawingCommands.updateTakeoffByScaleChangeSuccess({ drawingId: action.drawingId, newScale: action.newScale }),
      ])
    )
  );

  broadcastUpdateTakeoffByScaleChangeFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChangeFailed),
      map((action) => DrawingCommands.updateTakeoffByScaleChangeFailed({ drawingId: action.drawingId }))
    )
  );
}
