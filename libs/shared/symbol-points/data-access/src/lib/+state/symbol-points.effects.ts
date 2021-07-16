import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { SymbolPointsActionTypes, loadSymbolPointsSuccess, loadSymbolPointsFailure } from './symbol-points.actions';
import { catchError } from 'node_modules/rxjs/operators';
import { of } from 'rxjs/internal/observable/of';
import { map, switchMap } from 'rxjs/operators';
import { SymbolPointsService } from '../services/symbol-points.service';
import { SymbolPointIds } from '../models/symbol-point-ids.model';
import { SymbolPoints } from '../models/symbol-points.model';

@Injectable()
export class SymbolPointsEffects {
  loadSymbolPoints$ = createEffect(() => this.actions$.pipe(
    ofType(SymbolPointsActionTypes.loadSymbolPoints),
    switchMap(() => {
      return this.symbolPointsService.getDefaultIds().pipe(
      switchMap((IdsResponse: SymbolPointIds) => {
        return this.symbolPointsService.getByIds(IdsResponse.data).pipe(
          map((response: SymbolPoints) => loadSymbolPointsSuccess({ payload: response.data })),
          catchError(() => of(loadSymbolPointsFailure()))
        );
      }),
      catchError(() => of(loadSymbolPointsFailure())))
    }),
  ));
  constructor(private actions$: Actions, private symbolPointsService: SymbolPointsService) { }
}
