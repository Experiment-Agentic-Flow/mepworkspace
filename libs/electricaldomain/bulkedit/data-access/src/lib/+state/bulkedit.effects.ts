import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of } from 'rxjs';
import * as BulkEditActions from './bulkedit.actions';
import * as BulkEditFeature from './bulkedit.reducer';

@Injectable()
export class BulkEditEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.initBulkEdit),
      switchMap(() => of(BulkEditActions.loadBulkEditSuccess({ bulkEdit: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(BulkEditActions.loadBulkEditFailure({ error }));
      })
    )
  );
}
