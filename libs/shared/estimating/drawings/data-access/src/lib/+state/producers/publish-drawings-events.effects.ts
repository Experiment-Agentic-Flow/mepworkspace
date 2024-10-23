import { Injectable } from '@angular/core';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs';
import { createDrawingVersionSuccess, selectDrawing } from '../drawings.actions';

@Injectable()
export class PublishDrawingsEventsEffects {
  constructor(private actions$: Actions) {}

  drawingVersionCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(createDrawingVersionSuccess),
      map(({ activeVersionId, inactiveVersionId }) => {
        return DrawingsEvents.drawingVersionCreated({ activeVersionId, inactiveVersionId });
      })
    )
  );

  drawingSelected$ = createEffect(() =>
    this.actions$.pipe(
      ofType(selectDrawing),
      map(({ drawingId }) => {
        return DrawingsEvents.drawingSelected({ drawingId });
      })
    )
  );
}
