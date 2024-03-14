import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import * as SinglelinediagramActions from './singlelinediagram.actions';
import * as SinglelinediagramFeature from './singlelinediagram.reducer';

@Injectable()
export class SinglelinediagramEffects {
  private actions$ = inject(Actions);

  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SinglelinediagramActions.initSinglelinediagram),
      switchMap(() => of(SinglelinediagramActions.loadSinglelinediagramSuccess({ singlelinediagram: [] }))),
      catchError((error) => {
        console.error('Error', error);
        return of(SinglelinediagramActions.loadSinglelinediagramFailure({ error }));
      })
    )
  );
}
