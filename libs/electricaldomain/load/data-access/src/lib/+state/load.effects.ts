import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import * as LoadActions from './load.actions';
import * as LoadFeature from './load.reducer';

@Injectable()
export class LoadEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoadActions.initLoad),
      switchMap(() => of(LoadActions.loadLoadSuccess({ load: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(LoadActions.loadLoadFailure({ error }));
      })
    )
  );
}
