import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, mergeMap, of } from 'rxjs';
import * as DataAccessActions from './actions';
import { DataAccessService } from './service';

@Injectable()
export class DataAccessEffects {
  getPicklists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DataAccessActions.getPicklists),
      mergeMap((action) =>
        this.dataAccessService.getPicklists(action.listNames).pipe(
          map((lists) => DataAccessActions.getPicklistsSuccess({ lists })),
          catchError((error) => {
            // Note: API errors now handled by ErrorHandlingInterceptorService
            // this.mepToastService.error('Error retrieving picklists', 'toastError-getPicklists', 5000);
            return of(DataAccessActions.getPicklistsFailure({ error }));
          })
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private dataAccessService: DataAccessService
  ) {}
}
