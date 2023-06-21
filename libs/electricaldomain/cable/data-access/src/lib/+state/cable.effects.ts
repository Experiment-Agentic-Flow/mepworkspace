import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as CableActions from './cable.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

import { CableService } from '../services/cable.services';
import { CableEntity, CableEuroClassificationOptions } from './cable.models';

@Injectable()
export class CableEffects {
  private actions$ = inject(Actions);
  private cableService$ = inject(CableService);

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

getCableOptions$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.getCableOptions),
  switchMap(
    action => {
      return this.cableService$.getCableOptions(action.projectId, action.cableId).pipe(
        map(
          (response: CableEntity) => CableActions.getCableOptionsSuccess({cable: response})
        ),
        catchError((error) => of(CableActions.getCableOptionsFailure({error})))
      )
    }
  )
)
);

getCableEuroClassificationOptions$ = createEffect(() =>
this.actions$.pipe(
  ofType(CableActions.getCableEuroClassificationOptions),
  switchMap(
    action => {
      return this.cableService$.getCableEuroClassificationOptions(action.euroClass).pipe(
        map(
          (response: CableEuroClassificationOptions) => CableActions.getCableEuroClassificationOptionsSuccess({cableEuroClassificationOptions: response})
        ),
        catchError((error) => of(CableActions.getCableEuroClassificationOptionsFailure({error})))
      )
    }
  )
)
);

}