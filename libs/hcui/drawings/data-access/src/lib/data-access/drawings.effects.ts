import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom, switchMap } from 'rxjs/operators';
import { TakeoffOrchestratorApi, TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { handleScaleChangeRequested } from './drawings.actions';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { SplitWindowDrawingApi, SplitWindowDrawingCommands } from '@hcworkspace/hcui/takeoff/split-window/api';
import { EMPTY, of } from 'rxjs';

@Injectable()
export class DrawingsEffects {
  constructor(
    private actions$: Actions,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi,
    private splitWindowDrawingApi: SplitWindowDrawingApi
  ) {}

  handleScaleChangeRequested$ = createEffect(() =>
    this.actions$.pipe(
      ofType(handleScaleChangeRequested),
      withLatestFrom(this.splitWindowDrawingApi.isPrimaryDrawingDetached$),
      switchMap(([action, isDetached]) => {
        if (isDetached) {
          return of(
            SplitWindowDrawingCommands.updateTakeoffByScaleChange({
              estimateId: action.estimateId,
              scale: action.newScale,
              drawingId: action.drawingId,
              scaleMultiplier: action.scaleMultiplier,
            })
          );
        } else {
          this.takeoffOrchestratorApi.updateTakeoffByScaleChange(
            action.estimateId,
            action.newScale,
            action.drawingId,
            action.scaleMultiplier
          );
          return EMPTY;
        }
      })
    )
  );

  scaleChangeSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess),
        map((action) => DrawingCommands.scaleChangeSuccess({ drawingId: action.drawingId, newScale: action.newScale }))
      ),
    { dispatch: false }
  );
}
