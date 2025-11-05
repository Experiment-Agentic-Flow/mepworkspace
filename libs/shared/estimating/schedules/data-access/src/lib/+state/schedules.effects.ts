import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import {
  loadSchedules,
  loadSchedulesSuccess,
  loadSchedulesFailure,
} from './schedules.actions';

@Injectable()
export class SchedulesEffects {
  private actions$ = inject(Actions);

  loadSchedules$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadSchedules),
      switchMap(() =>
        // TODO: Replace with actual API call
        of([]).pipe(
          map((schedules) => loadSchedulesSuccess({ schedules })),
          catchError((error) => of(loadSchedulesFailure({ error })))
        )
      )
    )
  );
}