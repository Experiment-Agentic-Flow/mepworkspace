import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as CableActions from './cable.actions';
import { catchError, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class CableEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CableActions.initCable),
      switchMap(() => of(CableActions.loadCableSuccess({ cable: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(CableActions.loadCableFailure({ error }));
      })
    )
  );
}
