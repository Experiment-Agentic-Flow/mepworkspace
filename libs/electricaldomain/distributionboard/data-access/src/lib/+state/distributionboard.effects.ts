import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of } from 'rxjs';
import * as DistributionboardActions from './distributionboard.actions';
import * as DistributionboardFeature from './distributionboard.reducer';

@Injectable()
export class DistributionboardEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributionboardActions.initDistributionboard),
      switchMap(() => of(DistributionboardActions.loadDistributionboardSuccess({ distributionboard: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(DistributionboardActions.loadDistributionboardFailure({ error }));
      })
    )
  );
}
