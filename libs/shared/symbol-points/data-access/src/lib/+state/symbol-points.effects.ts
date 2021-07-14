import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';
import {SymbolPointsActionTypes, loadSymbolPointsSuccess, loadSymbolPointsFailure} from './symbol-points.actions';
import {catchError, mergeMap, tap} from 'node_modules/rxjs/operators';
import {of} from 'rxjs/internal/observable/of';
import {map, switchMap} from 'rxjs/operators';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';
import { SymbolPointsService } from '../services/symbol-points.service';

@Injectable()
export class SymbolPointsEffects {
  loadSymbolPointIDs$ = createEffect(() => this.actions$.pipe(
    ofType(SymbolPointsActionTypes.loadSymbolPointIDs),
    switchMap(() => {
      return this.symbolPointsService.getDefaultIds().pipe(mergeMap((action: any) => {
        return this.symbolPointsService.getByIds(action.data).pipe(
          map((response: any) => loadSymbolPointsSuccess({ payload: response.data })),
          catchError(() => {            
            return of(loadSymbolPointsFailure());
          })
        );
      }));
    }),
  ));

  constructor(private actions$: Actions, private symbolPointsService: SymbolPointsService) {}
}
