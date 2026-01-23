import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom, switchMap } from 'rxjs/operators';
import { TakeoffOrchestratorCommands, TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { handleScaleChangeRequested } from './drawings.actions';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { SplitWindowDrawingApi} from '@hcworkspace/hcui/takeoff/split-window/api';
import { EMPTY, of } from 'rxjs';

@Injectable()
export class DrawingsEffects {
  constructor(
    private actions$: Actions,
    private splitWindowDrawingApi: SplitWindowDrawingApi
  ) {}

  handleScaleChangeRequested$ = createEffect(() =>
    this.actions$.pipe(
      ofType(handleScaleChangeRequested),
      withLatestFrom(this.splitWindowDrawingApi.isPrimaryDrawingDetached$),
      switchMap(([action, isDetached]) => {
        if (isDetached) {
          return EMPTY;
        } else {
          return of(
            TakeoffOrchestratorCommands.updateTakeoffByScaleChange({
              estimateId: action.estimateId,
              newScale: action.newScale,
              drawingId: action.drawingId,
              scaleMultiplierRatio: action.scaleMultiplier,
            })
          );
        }
      })
    )
  );

  scaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess),
      map((action) => DrawingCommands.updateTakeoffByScaleChangeSuccess ({ drawingId: action.drawingId, newScale: action.newScale }))
    )
  );

  scaleChangeFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed),
      map((action) => DrawingCommands.updateTakeoffByScaleChangeFailed ({ drawingId: action.drawingId }))
    )
  );
}
