import { Injectable } from '@angular/core';
import * as TypicalsActions from './typicals.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, map } from 'rxjs/operators';
import { TypicalsService } from '../services/typicals.service';

@Injectable()
export class TypicalsEffects {
  constructor(
    private actions$: Actions<TypicalsActions.TypicalsActionsUnion>,
    private typicalsService: TypicalsService
  ) {}

  saveTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.saveTypical),
      map((action) => {
        return this.typicalsService.saveTypical().pipe(
          map((result) => {
            return TypicalsActions.saveTypicalSuccess({ response: result });
          })
        );
      })
    )
  );

  saveTypicalSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.saveTypicalSuccess),
      map((action) => action.response)
    )
  );
}
