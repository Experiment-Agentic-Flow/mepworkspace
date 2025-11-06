import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as DataAccessActions from './actions';
import { DataAccessService } from './service';

@Injectable()
export class DataAccessEffects {
  getSampleStrings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.getSampleStrings),
      mergeMap(() =>
        this.dataAccessService.getSampleStrings().pipe(
          map((strings: string[]) => DataAccessActions.getSampleStringsSuccess({ strings })),
          catchError(error => of(DataAccessActions.getSampleStringsFailure({ error })))
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataAccessService: DataAccessService
  ) {}
}
