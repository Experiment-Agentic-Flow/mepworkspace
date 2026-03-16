import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, map } from 'rxjs';
import * as BulkEditActions from './bulkedit.actions';
import * as BulkEditFeature from './bulkedit.reducer';
import { BulkEditService } from '../services/bulkedit-service';

@Injectable()
export class BulkEditEffects {
  private actions$ = inject(Actions);
  private bulkEditService = inject(BulkEditService);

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

  getBulkCables$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BulkEditActions.getBulkCables),
      switchMap((action) =>
        this.bulkEditService.getBulkCables(action.projectId).pipe(
          map((cables) => BulkEditActions.getBulkCablesSuccess({ cables })),
          catchError((error) => of(BulkEditActions.getBulkCablesFailure({ error })))
        )
      )
    )
  );
}
