import { Injectable } from '@angular/core';
import * as TypicalsActions from './typicals.actions';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { exhaustMap, map } from 'rxjs/operators';
import { TypicalsService } from '../services/typicals.service';

@Injectable()
export class TypicalsEffects {
  constructor(
    private actions$: Actions<TypicalsActions.TypicalsActionsUnion>,
    private typicalsService: TypicalsService,
  ) {}

  savedTypical$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.savedTypical),
      exhaustMap(() => {
        return this.typicalsService.savedTypical().pipe(
          map((result) => {
            
            return TypicalsActions.savedTypicalSuccess({response: result});
          }),
          
        );
      })
    )
  );  
       
  bulkUpdateNodesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.savedTypicalSuccess),
      map((action) =>
       //action.response ? this.toastService.success('Typical saved successfully') : this.toastService.error('Typical save failed');
      )
    )
  );
}
